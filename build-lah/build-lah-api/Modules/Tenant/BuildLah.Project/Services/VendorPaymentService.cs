using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Dtos.Validators;
using BuildLah.Project.Models;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using BuildLah.Tenant.Services;
using BuildLah.Library.Extensions;

namespace BuildLah.Project.Services
{
    public class VendorPaymentService : IVendorPaymentService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;
        private readonly BuildLah.Attachment.Services.IAttachmentService _attachmentService;
        private readonly IDocumentPrefixSettingsService _documentPrefixSettingsService;

        public VendorPaymentService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessages,
            BuildLah.Attachment.Services.IAttachmentService attachmentService,
            IDocumentPrefixSettingsService documentPrefixSettingsService)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
            _attachmentService = attachmentService;
            _documentPrefixSettingsService = documentPrefixSettingsService;
        }

        public async Task<ServiceResponse<VendorPaymentResponse>> CreateVendorPaymentAsync(Guid vendorInvoiceId, CreateVendorPaymentRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<VendorPaymentResponse>();

            // Validate
            var validator = new CreateVendorPaymentRequestValidator();
            var validationResult = await validator.ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                validationResult.Errors.ForEach(error => serviceResponse.AddError(_errorMessages.BadRequest(error.ErrorMessage)));
                return serviceResponse;
            }

            try
            {
                // Load invoice with project
                var invoice = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(false)
                    .Include(vi => vi.Project)
                    .FirstOrDefaultAsync(vi => vi.Id == vendorInvoiceId);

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
                if (request.AmountPaid <= 0)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PAYMENT_AMOUNT_INVALID.ToString()));
                    return serviceResponse;
                }

                if (request.AmountPaid > invoice.OutstandingAmount)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PAYMENT_EXCEEDS_OUTSTANDING.ToString()));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                try
                {
                    // Generate payment number
                    var paymentNumber = await GeneratePaymentNumberAsync(invoice.ProjectId, invoice.Project.ProjectCode);

                    // Create payment
                    var payment = new VendorPayment
                    {
                        Id = Guid.NewGuid(),
                        VendorInvoiceId = vendorInvoiceId,
                        PaymentNumber = paymentNumber,
                        PaymentDate = request.PaymentDate,
                        AmountPaid = request.AmountPaid,
                        PaymentMethod = request.PaymentMethod,
                        TransactionNumber = request.TransactionNumber,
                        Remarks = request.Remarks,
                        CreatedAt = DateTime.UtcNow,
                        IsDeleted = false
                    };

                    await _tenantUow.GetRepository<VendorPayment>().InsertAsync(payment);

                    // Upload receipt attachment if provided
                    if (request.PaymentAttachment != null)
                    {
                        var attachmentResponse = await _attachmentService.CreateAttachmentAsync(new BuildLah.Attachment.Dtos.CreateAttachmentRequest
                        {
                            File = request.PaymentAttachment,
                            ReferenceId = payment.Id,
                            Module = BuildLah.Attachment.Models.AttachmentModule.Payment,
                            SubModule = BuildLah.Attachment.Models.AttachmentSubModule.VendorPayment
                        }, tenantId, userId, userFullName);

                        if (attachmentResponse.Result == Result.Succeeded && attachmentResponse.Data != null)
                        {
                            payment.ReceiptAttachmentId = attachmentResponse.Data.Id;
                            await _tenantUow.GetRepository<VendorPayment>().UpdateAsync(payment);
                        }
                    }

                    // Update invoice
                    invoice.PaidAmount += request.AmountPaid;
                    invoice.OutstandingAmount = invoice.TotalAmount - invoice.PaidAmount;

                    // Update status based on payment
                    if (invoice.OutstandingAmount == 0)
                    {
                        invoice.Status = InvoiceStatus.FullyPaid;
                    }
                    else if (invoice.PaidAmount > 0 && invoice.OutstandingAmount > 0)
                    {
                        invoice.Status = InvoiceStatus.PartiallyPaid;
                    }

                    invoice.ModifiedAt = DateTime.UtcNow;

                    await _tenantUow.GetRepository<VendorInvoice>().UpdateAsync(invoice);

                    _tenantUow.CommitTransaction();

                    // Map to response
                    var response = _mapper.Map<VendorPaymentResponse>(payment);
                    response.InvoiceNumber = invoice.VendorInvoiceNumber;

                    serviceResponse.Data = response;
                }
                catch (Exception)
                {
                    _tenantUow.RollbackTransaction();
                    throw;
                }
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<VendorPaymentResponse>> GetVendorPaymentByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<VendorPaymentResponse>();

            try
            {
                var payment = await _tenantUow.GetRepository<VendorPayment>()
                    .Table(true)
                    .Include(vp => vp.VendorInvoice)
                    .FirstOrDefaultAsync(vp => vp.Id == id);

                if (payment == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Payment record not found"));
                    return serviceResponse;
                }

                var response = _mapper.Map<VendorPaymentResponse>(payment);
                response.InvoiceNumber = payment.VendorInvoice?.VendorInvoiceNumber;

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
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<VendorPaymentListingResponse>>> GetVendorPaymentListingAsync(Guid vendorInvoiceId, GetVendorPaymentsRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<VendorPaymentListingResponse>>();

            try
            {
                IQueryable<VendorPayment> query = _tenantUow.GetRepository<VendorPayment>()
                    .Table(true)
                    .Include(vp => vp.VendorInvoice)
                        .ThenInclude(vi => vi.Project)
                            .ThenInclude(p => p.Lead)
                                .ThenInclude(l => l.Property)
                    .Where(vp => vp.VendorInvoiceId == vendorInvoiceId);

                // Apply filters
                if (request.FromDate.HasValue)
                {
                    query = query.Where(vp => vp.PaymentDate >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(vp => vp.PaymentDate <= request.ToDate.Value);
                }

                // Get total count
                var totalCount = await query.CountAsync();

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderByDescending(vp => vp.PaymentDate).ThenByDescending(vp => vp.CreatedAt);
                }

                    // Apply pagination and ordering
                var payments = await query.Skip(request.Skip).Take(request.Take).ToListAsync();

                // Map to response
                var responses = payments.Select(payment => new VendorPaymentListingResponse
                {
                    Id = payment.Id,
                    PaymentMethod = payment.PaymentMethod,
                    AmountPaid = payment.AmountPaid,
                    PaymentDate = payment.PaymentDate,
                    PaymentCode = payment.PaymentNumber
                }).ToList();

                serviceResponse.Data = new PagedList<VendorPaymentListingResponse>(responses, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> VoidVendorPaymentAsync(Guid id, VoidPaymentRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var payment = await _tenantUow.GetRepository<VendorPayment>()
                    .Table(false)
                    .Include(vp => vp.VendorInvoice)
                    .FirstOrDefaultAsync(vp => vp.Id == id);

                if (payment == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Payment record not found"));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                try
                {
                    var invoice = payment.VendorInvoice;

                    // Soft delete payment and set void reason
                    payment.IsDeleted = true;
                    payment.DeletedAt = DateTime.UtcNow;
                    payment.ModifiedAt = DateTime.UtcNow;
                    payment.VoidReason = request.Reason;

                    await _tenantUow.GetRepository<VendorPayment>().UpdateAsync(payment);

                    // Reverse payment from invoice
                    invoice.PaidAmount -= payment.AmountPaid;
                    invoice.OutstandingAmount = invoice.TotalAmount - invoice.PaidAmount;

                    // Update status
                    if (invoice.PaidAmount == 0)
                    {
                        invoice.Status = InvoiceStatus.Issued;
                    }
                    else if (invoice.OutstandingAmount > 0)
                    {
                        invoice.Status = InvoiceStatus.PartiallyPaid;
                    }

                    invoice.ModifiedAt = DateTime.UtcNow;

                    await _tenantUow.GetRepository<VendorInvoice>().UpdateAsync(invoice);

                    _tenantUow.CommitTransaction();

                    serviceResponse.Data = true;
                }
                catch (Exception)
                {
                    _tenantUow.RollbackTransaction();
                    throw;
                }
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<PortfolioVendorPaymentListingResponse>>> GetPortfolioVendorPaymentListingAsync(GetPortfolioVendorPaymentsListingRequest request, bool isAdmin, Guid? userId)
        {
            var serviceResponse = new ServiceResponse<PagedList<PortfolioVendorPaymentListingResponse>>();

            try
            {
                IQueryable<VendorPayment> query = _tenantUow.GetRepository<VendorPayment>()
                    .Table(true)
                    .Include(vp => vp.VendorInvoice)
                        .ThenInclude(vi => vi.Project)
                            .ThenInclude(p => p.Lead)
                                .ThenInclude(l => l.Property);

                // Access control: Non-admin users see only projects they handle
                if (!isAdmin && userId.HasValue)
                {
                    var assignedProjectIds = await _tenantUow.GetRepository<ProjectHandler>()
                        .Table(true)
                        .Where(ph => ph.UserId == userId.Value)
                        .Select(ph => ph.ProjectId)
                        .ToListAsync();

                    query = query.Where(vp => assignedProjectIds.Contains(vp.VendorInvoice.ProjectId));
                }
                // Admins see all projects - no additional filter needed

                // Apply filters
                if (request.ProjectId.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoice.ProjectId == request.ProjectId.Value);
                }

                if (request.VendorId.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoice.VendorId == request.VendorId.Value);
                }

                if (request.InvoiceId.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoiceId == request.InvoiceId.Value);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(vp => vp.PaymentDate >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(vp => vp.PaymentDate <= request.ToDate.Value);
                }

                if (request.InvoiceStatus.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoice.Status == request.InvoiceStatus.Value);
                }

                // Get total count
                var totalCount = await query.CountAsync();

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                }
                else
                {
                    query = query.OrderByDescending(vp => vp.PaymentDate).ThenByDescending(vp => vp.CreatedAt);
                }

                // Apply pagination and ordering
                var payments = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Get all unique vendor IDs
                var vendorIds = payments.Select(p => p.VendorInvoice.VendorId).Distinct().ToList();

                // Load vendor information
                var vendors = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .Where(v => vendorIds.Contains(v.Id))
                    .ToListAsync();

                var vendorDict = vendors.ToDictionary(v => v.Id, v => v.CompanyName);

                // Map to response
                var responses = payments.Select(payment => new PortfolioVendorPaymentListingResponse
                {
                    Id = payment.Id,
                    InvoiceNumber = payment.VendorInvoice?.VendorInvoiceNumber,
                    AmountInvoiced = payment.VendorInvoice?.TotalAmount ?? 0,
                    AmountPaid = payment.AmountPaid,
                    Status = payment.VendorInvoice?.Status ?? InvoiceStatus.Draft,
                    VendorName = vendorDict.ContainsKey(payment.VendorInvoice.VendorId)
                        ? vendorDict[payment.VendorInvoice.VendorId]
                        : null,
                    ProjectCode = payment.VendorInvoice?.Project?.ProjectCode,
                    PropertyName = payment.VendorInvoice?.Project?.Lead?.Property?.PropertyName,
                    PaymentDate = payment.PaymentDate
                }).ToList();

                serviceResponse.Data = new PagedList<PortfolioVendorPaymentListingResponse>(responses, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<byte[]>> ExportVendorPaymentsAsync(GetPortfolioVendorPaymentsListingRequest request, bool isAdmin, Guid? userId)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                // Build base query with necessary includes
                IQueryable<VendorPayment> query = _tenantUow.GetRepository<VendorPayment>()
                    .Table(true)
                    .Include(vp => vp.VendorInvoice)
                        .ThenInclude(vi => vi.Project)
                            .ThenInclude(p => p.Lead)
                                .ThenInclude(l => l.Property);

                // Apply user filtering based on project handlers
                if (!isAdmin && userId.HasValue)
                {
                    var handledProjectIds = await _tenantUow.GetRepository<ProjectHandler>()
                        .Table(true)
                        .Where(ph => ph.UserId == userId.Value)
                        .Select(ph => ph.ProjectId)
                        .ToListAsync();

                    query = query.Where(vp => handledProjectIds.Contains(vp.VendorInvoice.ProjectId));
                }

                // Apply filters
                if (request.ProjectId.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoice.ProjectId == request.ProjectId.Value);
                }

                if (request.VendorId.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoice.VendorId == request.VendorId.Value);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(vp => vp.PaymentDate >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(vp => vp.PaymentDate <= request.ToDate.Value);
                }

                if (request.InvoiceStatus.HasValue)
                {
                    query = query.Where(vp => vp.VendorInvoice.Status == request.InvoiceStatus.Value);
                }

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                }
                else
                {
                    query = query.OrderByDescending(vp => vp.PaymentDate).ThenByDescending(vp => vp.CreatedAt);
                }

                // Apply pagination and ordering
                var payments = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Get all unique vendor IDs
                var vendorIds = payments.Select(p => p.VendorInvoice.VendorId).Distinct().ToList();

                // Load vendor information
                var vendors = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .Where(v => vendorIds.Contains(v.Id))
                    .ToListAsync();

                var vendorDict = vendors.ToDictionary(v => v.Id, v => v.CompanyName);

                // Map to listing response
                var exportData = payments.Select(payment => new PortfolioVendorPaymentListingResponse
                {
                    Id = payment.Id,
                    InvoiceNumber = payment.VendorInvoice?.VendorInvoiceNumber,
                    AmountInvoiced = payment.VendorInvoice?.TotalAmount ?? 0,
                    AmountPaid = payment.AmountPaid,
                    Status = payment.VendorInvoice?.Status ?? InvoiceStatus.Draft,
                    VendorName = vendorDict.ContainsKey(payment.VendorInvoice.VendorId)
                        ? vendorDict[payment.VendorInvoice.VendorId]
                        : null,
                    ProjectCode = payment.VendorInvoice?.Project?.ProjectCode,
                    PropertyName = payment.VendorInvoice?.Project?.Lead?.Property?.PropertyName,
                    PaymentDate = payment.PaymentDate
                }).ToList();

                // Create Excel
                var excelData = ConstructVendorPaymentExcel(exportData);

                serviceResponse.Data = excelData;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private byte[] ConstructVendorPaymentExcel(List<PortfolioVendorPaymentListingResponse> data)
        {
            var dataTable = ConstructVendorPaymentDataTable(data);
            using (var xLWorkbook = new XLWorkbook())
            {
                var ws = xLWorkbook.Worksheets.Add("Vendor Payment");
                ws.Cell(1, 1).InsertTable(dataTable);
                ws.Columns().AdjustToContents();
                using (var stream = new MemoryStream())
                {
                    xLWorkbook.SaveAs(stream);
                    return stream.ToArray();
                }
            }
        }

        private DataTable ConstructVendorPaymentDataTable(List<PortfolioVendorPaymentListingResponse> data)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("Invoice No", typeof(string));
            dataTable.Columns.Add("Project Code", typeof(string));
            dataTable.Columns.Add("Property Name", typeof(string));
            dataTable.Columns.Add("Vendor Name", typeof(string));
            dataTable.Columns.Add("Amount Invoiced", typeof(decimal));
            dataTable.Columns.Add("Amount Paid", typeof(decimal));
            dataTable.Columns.Add("Payment Date", typeof(DateTime));
            dataTable.Columns.Add("Status", typeof(string));

            foreach (var item in data)
            {
                dataTable.Rows.Add(
                    item.InvoiceNumber,
                    item.ProjectCode,
                    item.PropertyName,
                    item.VendorName,
                    item.AmountInvoiced,
                    item.AmountPaid,
                    item.PaymentDate,
                    item.Status.ToString()
                );
            }

            return dataTable;
        }

        private async Task<string> GeneratePaymentNumberAsync(Guid projectId, string projectCode)
        {
            var count = await _tenantUow.GetRepository<VendorPayment>()
                .Table(true)
                .Include(vp => vp.VendorInvoice)
                .CountAsync(vp => vp.VendorInvoice.ProjectId == projectId);

            var vendorPaymentPrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.VendorPayment);
            return $"{vendorPaymentPrefix}-{projectCode}-{(count + 1):000}";
        }
    }
}
