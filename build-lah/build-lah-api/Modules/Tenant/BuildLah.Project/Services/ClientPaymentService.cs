using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Dtos.Validators;
using BuildLah.Project.Models;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System.Data;
using BuildLah.Tenant.Services;

namespace BuildLah.Project.Services
{
    public class ClientPaymentService : IClientPaymentService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;
        private readonly BuildLah.Attachment.Services.IAttachmentService _attachmentService;
        private readonly BuildLah.Attachment.Models.AttachmentSettings _attachmentSettings;
        private readonly IProjectService _projectService;
        private readonly IDocumentPrefixSettingsService _documentPrefixSettingsService;

        public ClientPaymentService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessages,
            BuildLah.Attachment.Services.IAttachmentService attachmentService,
            IOptions<BuildLah.Attachment.Models.AttachmentSettings> attachmentSettings,
            IProjectService projectService,
            IDocumentPrefixSettingsService documentPrefixSettingsService)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
            _attachmentService = attachmentService;
            _attachmentSettings = attachmentSettings.Value;
            _projectService = projectService;
            _documentPrefixSettingsService = documentPrefixSettingsService;
        }

        public async Task<ServiceResponse<ClientPaymentResponse>> CreateClientPaymentAsync(Guid userId, Guid clientInvoiceId, CreateClientPaymentRequest request, string tenantId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<ClientPaymentResponse>();

            // Validate request
            var validationResult = await new CreateClientPaymentRequestValidator(_attachmentSettings).ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            // Get invoice with payments
            var invoice = await _tenantUow.GetRepository<ClientInvoice>()
                .Table(false)
                .Include(i => i.Payments)
                .Include(i => i.Project)
                .FirstOrDefaultAsync(i => i.Id == clientInvoiceId && !i.IsDeleted);

            if (invoice == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            // Validate invoice status
            if (invoice.Status == InvoiceStatus.Draft)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CANNOT_PAY_DRAFT_INVOICE.ToString()));
                return serviceResponse;
            }

            if (invoice.Status == InvoiceStatus.Voided)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CANNOT_PAY_VOID_INVOICE.ToString()));
                return serviceResponse;
            }

            // Validate payment amount
            if (request.AmountReceived <= 0)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PAYMENT_AMOUNT_INVALID.ToString()));
                return serviceResponse;
            }

            // Note: We allow overpayments - excess will be credited to the project for future invoices

            _tenantUow.BeginTransaction();

            try
            {
                // Generate payment number
                var paymentNumber = await GeneratePaymentNumberAsync(invoice.ProjectId);

                // Get project to check for existing credit balance
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(false)
                    .FirstOrDefaultAsync(p => p.Id == invoice.ProjectId);

                if (project == null)
                {
                    _tenantUow.RollbackTransaction();
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Calculate payment application with auto-applied credit
                var creditUsed = 0m;
                var overpayment = 0m;
                var amountFromPayment = request.AmountReceived;

                // Auto-apply existing credit balance from project first
                if (project.CreditBalance > 0 && invoice.OutstandingAmount > 0)
                {
                    // Use credit up to the outstanding amount
                    creditUsed = Math.Min(project.CreditBalance, invoice.OutstandingAmount);
                }

                // Calculate total amount available (actual payment + auto-applied credit)
                var totalAmountAvailable = request.AmountReceived + creditUsed;

                // Determine how much to apply to invoice and if there's overpayment
                var amountToApplyToInvoice = Math.Min(totalAmountAvailable, invoice.OutstandingAmount);

                // If total available exceeds outstanding, we have overpayment
                if (totalAmountAvailable > invoice.OutstandingAmount)
                {
                    overpayment = totalAmountAvailable - invoice.OutstandingAmount;
                }

                // Create payment record first (without attachment)
                var payment = new ClientPayment
                {
                    ClientInvoiceId = clientInvoiceId,
                    PaymentNumber = paymentNumber,
                    ContactName = request.ContactName,
                    PaymentDate = request.PaymentDate,
                    AmountReceived = request.AmountReceived,
                    PaymentMethod = request.PaymentMethod,
                    DepositTo = request.DepositTo,
                    TransactionNumber = request.TransactionNumber,
                    Remarks = request.Remarks,
                    TaxDeducted = request.TaxDeducted,
                    CreditApplied = creditUsed, // Track auto-applied credit from project balance
                    ReceiptAttachmentId = null,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<ClientPayment>().InsertAsync(payment);

                // Upload receipt file if provided (using payment ID as reference)
                if (request.PaymentAttachment != null)
                {
                    var uploadRequest = new BuildLah.Attachment.Dtos.CreateAttachmentRequest
                    {
                        File = request.PaymentAttachment,
                        ReferenceId = payment.Id, // Use payment ID as reference
                        Module = BuildLah.Attachment.Models.AttachmentModule.Payment,
                        SubModule = BuildLah.Attachment.Models.AttachmentSubModule.ClientPayment,
                        ContentCategory = null,
                        FolderId = null
                    };

                    var uploadResult = await _attachmentService.CreateAttachmentAsync(uploadRequest, tenantId, userId.ToString(), userFullName);
                    if (uploadResult.Result != Result.Succeeded || uploadResult.Data == null)
                    {
                        _tenantUow.RollbackTransaction();
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_UPLOAD_FAILED.ToString()));
                        return serviceResponse;
                    }

                    // Update payment with attachment ID
                    payment.ReceiptAttachmentId = uploadResult.Data.Id;
                    payment.ModifiedAt = DateTime.UtcNow;
                    await _tenantUow.GetRepository<ClientPayment>().UpdateAsync(payment);
                }

                // Update invoice amounts (apply total: payment + auto-applied credit)
                invoice.AmountReceived += amountToApplyToInvoice;
                invoice.OutstandingAmount = invoice.AmountInvoiced - invoice.AmountReceived;
                invoice.ModifiedAt = DateTime.UtcNow;

                // Update invoice status based on payment
                if (invoice.OutstandingAmount == 0)
                {
                    invoice.Status = InvoiceStatus.FullyPaid;
                }
                else if (invoice.AmountReceived > 0 && invoice.OutstandingAmount > 0)
                {
                    invoice.Status = InvoiceStatus.PartiallyPaid;
                }

                await _tenantUow.GetRepository<ClientInvoice>().UpdateAsync(invoice);
                await _projectService.UpdatePaymentStageStatusAsync(invoice.ProjectPaymentTermStageId);

                // Update project credit balance
                // Deduct the credit used and add any new overpayment
                project.CreditBalance -= creditUsed; // Remove auto-applied credit
                project.CreditBalance += overpayment; // Add any new overpayment
                project.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Domains.Project>().UpdateAsync(project);

                _tenantUow.CommitTransaction();

                // Map to response
                var response = _mapper.Map<ClientPaymentResponse>(payment);
                response.InvoiceNumber = invoice.InvoiceNumber;

                // Populate company bank details if available
                if (payment.DepositTo.HasValue)
                {
                    var companyBankDetails = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.CompanyBankDetails>()
                        .Table(true)
                        .FirstOrDefaultAsync(b => b.Id == payment.DepositTo.Value);

                    if (companyBankDetails != null)
                    {
                        response.CompanyBankDetails = _mapper.Map<BuildLah.Tenant.Dtos.CompanyBankDetailsResponse>(companyBankDetails);
                    }
                }

                // Populate receipt attachment if available
                if (payment.ReceiptAttachmentId.HasValue)
                {
                    var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(payment.ReceiptAttachmentId.Value);
                    if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                    {
                        response.ReceiptAttachment = attachmentResult.Data;
                    }
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ClientPaymentResponse>> GetPaymentByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<ClientPaymentResponse>();

            var payment = await _tenantUow.GetRepository<ClientPayment>()
                .Table(true)
                .Include(p => p.ClientInvoice)
                .Include(p => p.CompanyBankDetails)
                .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);

            if (payment == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CLIENT_PAYMENT_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var response = _mapper.Map<ClientPaymentResponse>(payment);
            response.InvoiceNumber = payment.ClientInvoice?.InvoiceNumber;

            // Populate company bank details if available
            if (payment.CompanyBankDetails != null)
            {
                response.CompanyBankDetails = _mapper.Map<BuildLah.Tenant.Dtos.CompanyBankDetailsResponse>(payment.CompanyBankDetails);
            }

            // Populate receipt attachment if available
            if (payment.ReceiptAttachmentId.HasValue)
            {
                var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(payment.ReceiptAttachmentId.Value);
                if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                {
                    response.ReceiptAttachment = attachmentResult.Data;
                }
            }

            serviceResponse.Data = response;
            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<ClientPaymentListingResponse>>> GetClientPaymentListingAsync(Guid clientInvoiceId, GetClientPaymentsRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ClientPaymentListingResponse>>();

            try
            {
                IQueryable<ClientPayment> query = _tenantUow.GetRepository<ClientPayment>()
                    .Table(true)
                    .Include(p => p.ClientInvoice)
                    .Where(p => p.ClientInvoiceId == clientInvoiceId);

                // Apply filters
                if (request.FromDate.HasValue)
                {
                    query = query.Where(p => p.PaymentDate >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(p => p.PaymentDate <= request.ToDate.Value);
                }

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    // Order by payment date descending
                    query = query.OrderByDescending(p => p.PaymentDate).ThenByDescending(p => p.CreatedAt);
                }

                // Get total count
                var totalCount = await query.CountAsync();

                // Apply pagination
                var payments = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Map to listing response
                var responses = payments.Select(p => new ClientPaymentListingResponse
                {
                    Id = p.Id,
                    ContactName = p.ContactName,
                    PaymentMethod = p.PaymentMethod,
                    AmountReceived = p.AmountReceived,
                    PaymentDate = p.PaymentDate
                }).ToList();

                serviceResponse.Data = new PagedList<ClientPaymentListingResponse>(responses, totalCount, request.Skip, request.Take);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> VoidPaymentAsync(Guid userId, Guid id, VoidPaymentRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var payment = await _tenantUow.GetRepository<ClientPayment>()
                .Table(false)
                .Include(p => p.ClientInvoice)
                .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);

            if (payment == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CLIENT_PAYMENT_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var invoice = payment.ClientInvoice;

            _tenantUow.BeginTransaction();

            try
            {
                // Set void reason before deleting
                payment.VoidReason = request.Reason;
                payment.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<ClientPayment>().UpdateAsync(payment);

                // Delete payment (soft delete)
                await _tenantUow.GetRepository<ClientPayment>().DeleteAsync(payment);

                // Calculate the amount that was actually applied to the invoice (excluding credit)
                var amountAppliedToInvoice = payment.AmountReceived - payment.CreditApplied;

                // Recalculate invoice amounts
                invoice.AmountReceived -= amountAppliedToInvoice;
                invoice.OutstandingAmount = invoice.AmountInvoiced - invoice.AmountReceived;
                invoice.ModifiedAt = DateTime.UtcNow;

                // Update invoice status
                if (invoice.AmountReceived == 0)
                {
                    invoice.Status = InvoiceStatus.Issued;
                }
                else if (invoice.OutstandingAmount > 0)
                {
                    invoice.Status = InvoiceStatus.PartiallyPaid;
                }

                await _tenantUow.GetRepository<ClientInvoice>().UpdateAsync(invoice);

                // If this payment had created a credit, reverse it from the project's credit balance
                if (payment.CreditApplied > 0)
                {
                    var project = await _tenantUow.GetRepository<Domains.Project>()
                        .Table(false)
                        .FirstOrDefaultAsync(p => p.Id == invoice.ProjectId);

                    if (project != null)
                    {
                        project.CreditBalance -= payment.CreditApplied;
                        project.ModifiedAt = DateTime.UtcNow;
                        await _tenantUow.GetRepository<Domains.Project>().UpdateAsync(project);
                    }
                }

                _tenantUow.CommitTransaction();

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<ClientCollectionListingResponse>>> GetClientCollectionsAsync(GetClientCollectionsRequest request, bool isAdmin, Guid? userId)
        {
            var serviceResponse = new ServiceResponse<PagedList<ClientCollectionListingResponse>>();

            try
            {
                IQueryable<ClientPayment> query = _tenantUow.GetRepository<ClientPayment>()
                    .Table(true)
                    .Include(p => p.ClientInvoice)
                        .ThenInclude(i => i.Project)
                            .ThenInclude(p => p.Lead)
                                .ThenInclude(l => l.Client)
                    .Include(p => p.ClientInvoice)
                        .ThenInclude(i => i.ProjectPaymentTermStage);

                // Access control: Non-admin users see only projects they handle
                if (!isAdmin && userId.HasValue)
                {
                    var assignedProjectIds = await _tenantUow.GetRepository<ProjectHandler>()
                        .Table(true)
                        .Where(ph => ph.UserId == userId.Value)
                        .Select(ph => ph.ProjectId)
                        .ToListAsync();

                    query = query.Where(p => assignedProjectIds.Contains(p.ClientInvoice.ProjectId));
                }
                // Admins see all projects - no additional filter needed

                // Apply filters
                if (request.ProjectId.HasValue)
                {
                    query = query.Where(p => p.ClientInvoice.ProjectId == request.ProjectId.Value);
                }

                if (request.InvoiceId.HasValue)
                {
                    query = query.Where(p => p.ClientInvoiceId == request.InvoiceId.Value);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(p => p.PaymentDate >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(p => p.PaymentDate <= request.ToDate.Value);
                }

                if (request.InvoiceStatus.HasValue)
                {
                    query = query.Where(p => p.ClientInvoice.Status == request.InvoiceStatus.Value);
                }

                // Order by payment date descending
                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderByDescending(p => p.PaymentDate).ThenByDescending(p => p.CreatedAt);
                }

                // Get total count
                var totalCount = await query.CountAsync();

                // Apply pagination
                var payments = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Map to response
                var responses = payments.Select(p => new ClientCollectionListingResponse
                {
                    Id = p.Id,
                    ProjectId = p.ClientInvoice?.Project?.Id,
                    InvoiceId = p.ClientInvoice?.Id,
                    InvoiceNumber = p.ClientInvoice?.InvoiceNumber,
                    ProjectCode = p.ClientInvoice?.Project?.ProjectCode,
                    PropertyName = p.ClientInvoice?.Project?.Lead?.Property?.PropertyName,
                    ClientName = p.ClientInvoice?.Project?.Lead?.Client?.Name,
                    Stages = p.ClientInvoice?.ProjectPaymentTermStage?.StageNumber ?? 0,
                    PaymentMethod = p.PaymentMethod,
                    AmountInvoiced = p.ClientInvoice?.AmountInvoiced,
                    AmountReceived = p.AmountReceived,
                    TransactionNumber = p.TransactionNumber,
                    DateReceived = p.PaymentDate,
                    Status = p.ClientInvoice?.ProjectPaymentTermStage?.Status ?? PaymentStageStatus.NotDue
                }).ToList();

                serviceResponse.Data = new PagedList<ClientCollectionListingResponse>(responses, totalCount, request.Skip, request.Take);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportClientCollectionsAsync(GetClientCollectionsRequest request, bool isAdmin, Guid? userId)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                // Build base query with all necessary includes
                IQueryable<ClientPayment> query = _tenantUow.GetRepository<ClientPayment>()
                    .Table(true)
                    .Include(p => p.ClientInvoice)
                        .ThenInclude(i => i.Project)
                            .ThenInclude(p => p.Lead)
                                .ThenInclude(l => l.Client)
                    .Include(p => p.ClientInvoice)
                        .ThenInclude(i => i.ProjectPaymentTermStage);

                // Apply user filtering based on project handlers
                if (!isAdmin && userId.HasValue)
                {
                    var handledProjectIds = await _tenantUow.GetRepository<ProjectHandler>()
                        .Table(true)
                        .Where(ph => ph.UserId == userId.Value)
                        .Select(ph => ph.ProjectId)
                        .ToListAsync();

                    query = query.Where(p => handledProjectIds.Contains(p.ClientInvoice.ProjectId));
                }

                // Apply filters
                if (request.ProjectId.HasValue)
                {
                    query = query.Where(p => p.ClientInvoice.ProjectId == request.ProjectId.Value);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(p => p.PaymentDate >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(p => p.PaymentDate <= request.ToDate.Value);
                }

                if (request.InvoiceStatus.HasValue)
                {
                    query = query.Where(p => p.ClientInvoice.Status == request.InvoiceStatus.Value);
                }

                // Get all data
                var payments = await query
                    .OrderByDescending(p => p.PaymentDate)
                    .ToListAsync();

                // Map to listing response
                var exportData = payments.Select(p => new ClientCollectionListingResponse
                {
                    Id = p.Id,
                    ProjectCode = p.ClientInvoice?.Project?.ProjectCode,
                    PropertyName = p.ClientInvoice?.Project?.Lead?.Property?.PropertyName,
                    ClientName = p.ClientInvoice?.Project?.Lead?.Client?.Name,
                    Stages = p.ClientInvoice?.ProjectPaymentTermStage?.StageNumber ?? 0,
                    PaymentMethod = p.PaymentMethod,
                    AmountReceived = p.AmountReceived,
                    TransactionNumber = p.TransactionNumber,
                    DateReceived = p.PaymentDate,
                    Status = p.ClientInvoice?.ProjectPaymentTermStage?.Status ?? PaymentStageStatus.NotDue
                }).ToList();

                // Create Excel
                var excelData = ConstructClientCollectionExcel(exportData);

                serviceResponse.Data = excelData;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private byte[] ConstructClientCollectionExcel(List<ClientCollectionListingResponse> data)
        {
            var dataTable = ConstructClientCollectionDataTable(data);
            using (var xLWorkbook = new XLWorkbook())
            {
                var ws = xLWorkbook.Worksheets.Add("Client Collection");
                ws.Cell(1, 1).InsertTable(dataTable);
                ws.Columns().AdjustToContents();
                using (var stream = new MemoryStream())
                {
                    xLWorkbook.SaveAs(stream);
                    return stream.ToArray();
                }
            }
        }

        private DataTable ConstructClientCollectionDataTable(List<ClientCollectionListingResponse> data)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("Project Code", typeof(string));
            dataTable.Columns.Add("Property Name", typeof(string));
            dataTable.Columns.Add("Client Name", typeof(string));
            dataTable.Columns.Add("Stage", typeof(int));
            dataTable.Columns.Add("Payment Method", typeof(string));
            dataTable.Columns.Add("Amount", typeof(decimal));
            dataTable.Columns.Add("Transaction No", typeof(string));
            dataTable.Columns.Add("Date Received", typeof(DateTime));
            dataTable.Columns.Add("Status", typeof(string));

            foreach (var item in data)
            {
                dataTable.Rows.Add(
                    item.ProjectCode,
                    item.PropertyName,
                    item.ClientName,
                    item.Stages,
                    item.PaymentMethod.ToString(),
                    item.AmountReceived,
                    item.TransactionNumber,
                    item.DateReceived,
                    item.Status.ToString()
                );
            }

            return dataTable;
        }

        private async Task<string> GeneratePaymentNumberAsync(Guid projectId)
        {
            // Get project to access project code
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null)
            {
                return $"PMT-{Guid.NewGuid().ToString().Substring(0, 8).ToUpper()}";
            }

            // Get count of ALL payments for this project (including voided/deleted ones)
            // This ensures we don't reuse payment numbers even after voiding payments
            // We use Table(false) to avoid query filters and count all records
            var allPayments = await _tenantUow.GetRepository<ClientPayment>()
                .Table(false)
                .Include(p => p.ClientInvoice)
                .Where(p => p.ClientInvoice.ProjectId == projectId)
                .IgnoreQueryFilters() // Ignore soft delete filter to count ALL records
                .ToListAsync();

            var paymentCount = allPayments.Count;
            var sequentialNumber = paymentCount + 1;

            var paymentPrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.ClientPayment);
            return $"{paymentPrefix}-{project.ProjectCode}-{sequentialNumber:000}";
        }
    }
}
