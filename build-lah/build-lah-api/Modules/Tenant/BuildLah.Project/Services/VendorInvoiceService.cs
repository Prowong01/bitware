using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Dtos.Validators;
using BuildLah.Project.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;
using BuildLah.Attachment.Services;
using BuildLah.Attachment.Dtos;
using BuildLah.Tenant.Services;
using BuildLah.Library.Extensions;

namespace BuildLah.Project.Services
{
    public class VendorInvoiceService : IVendorInvoiceService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;
        private readonly IAttachmentService _attachmentService;
        private readonly IDocumentPrefixSettingsService _documentPrefixSettingsService;

        public VendorInvoiceService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessages,
            IAttachmentService attachmentService,
            IDocumentPrefixSettingsService documentPrefixSettingsService)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
            _attachmentService = attachmentService;
            _documentPrefixSettingsService = documentPrefixSettingsService;
        }

        public async Task<ServiceResponse<VendorInvoiceResponse>> CreateVendorInvoiceAsync(Guid projectId, CreateVendorInvoiceRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<VendorInvoiceResponse>();

            // Validate
            var validator = new CreateVendorInvoiceRequestValidator();
            var validationResult = await validator.ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                validationResult.Errors.ForEach(error => serviceResponse.AddError(_errorMessages.BadRequest(error.ErrorMessage)));
                return serviceResponse;
            }

            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate at least one payment stage has been reached (project has started)
                var hasStartedProject = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                    .Table(true)
                    .AnyAsync(pt => pt.ProjectId == projectId && pt.DueDate.HasValue);

                if (!hasStartedProject)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PROJECT_NOT_STARTED.ToString()));
                    return serviceResponse;
                }

                // Validate CategoryId belongs to the vendor (if provided)
                if (request.CategoryId.HasValue)
                {
                    var vendorCategory = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplierCategory>()
                        .Table(true)
                        .FirstOrDefaultAsync(vsc => vsc.VendorSupplier.Id == request.VendorId &&
                                                    vsc.Category.Id == request.CategoryId.Value);

                    if (vendorCategory == null)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NOT_BELONG_TO_VENDOR.ToString()));
                        return serviceResponse;
                    }
                }

                // Validate rows
                if (request.Rows == null || !request.Rows.Any())
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("At least one invoice row is required"));
                    return serviceResponse;
                }

                // Generate vendor invoice number
                var count = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .CountAsync(vi => vi.ProjectId == projectId);

                var vendorInvoicePrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.VendorInvoice);
                var vendorInvoiceNumber = $"{vendorInvoicePrefix}-{project.ProjectCode}-{(count + 1):000}";

                // Calculate amounts from rows
                decimal subTotal = 0;
                decimal totalTax = 0;
                var rows = new System.Collections.Generic.List<VendorInvoiceRow>();

                var invoiceId = Guid.NewGuid();
                foreach (var rowRequest in request.Rows)
                {
                    var rowSubTotal = rowRequest.Quantity * rowRequest.Rate;
                    var rowTaxAmount = rowSubTotal * (rowRequest.TaxPercentage / 100);
                    var rowAmount = rowSubTotal + rowTaxAmount;

                    subTotal += rowSubTotal;
                    totalTax += rowTaxAmount;

                    var row = new VendorInvoiceRow
                    {
                        Id = Guid.NewGuid(),
                        VendorInvoiceId = invoiceId,
                        VendorSupplierId = request.VendorId,
                        RowNumber = rowRequest.RowNumber,
                        ItemName = rowRequest.ItemName,
                        ItemDescription = rowRequest.ItemDescription,
                        Quantity = rowRequest.Quantity,
                        Rate = rowRequest.Rate,
                        TaxPercentage = rowRequest.TaxPercentage,
                        TaxAmount = rowTaxAmount,
                        SubTotal = rowSubTotal,
                        Amount = rowAmount
                    };

                    rows.Add(row);
                }

                // Calculate discount amount from percentage if provided
                decimal discountAmount = request.LumpSumDiscountAmount ?? 0;
                decimal discountPercentage = request.LumpSumDiscountPercentage ?? 0;

                if (request.LumpSumDiscountPercentage.HasValue && !request.LumpSumDiscountAmount.HasValue)
                {
                    discountAmount = subTotal * (request.LumpSumDiscountPercentage.Value / 100);
                }

                // Calculate final total amount
                var totalAmount = subTotal - discountAmount + totalTax;

                // Create vendor invoice
                var vendorInvoice = new VendorInvoice
                {
                    Id = invoiceId,
                    ProjectId = projectId,
                    VendorId = request.VendorId,
                    CategoryId = request.CategoryId,
                    VendorInvoiceNumber = vendorInvoiceNumber,
                    DateInvoiced = request.DateInvoiced,
                    DueDate = request.DueDate,
                    SubTotal = subTotal,
                    DiscountPercentage = discountPercentage,
                    DiscountAmount = discountAmount,
                    TotalTax = totalTax,
                    TotalAmount = totalAmount,
                    PaidAmount = 0,
                    OutstandingAmount = totalAmount,
                    Status = InvoiceStatus.Draft,
                    AttachmentId = null,
                    Remarks = request.Remarks,
                    CreatedAt = DateTime.UtcNow,
                    IsDeleted = false
                };

                _tenantUow.BeginTransaction();

                await _tenantUow.GetRepository<VendorInvoice>().InsertAsync(vendorInvoice);

                // Insert rows
                foreach (var row in rows)
                {
                    await _tenantUow.GetRepository<VendorInvoiceRow>().InsertAsync(row);
                }

                // Handle attachment upload if provided
                if (request.InvoiceAttachment != null)
                {
                    var uploadRequest = new CreateAttachmentRequest
                    {
                        File = request.InvoiceAttachment,
                        ReferenceId = vendorInvoice.Id,
                        Module = BuildLah.Attachment.Models.AttachmentModule.Payment,
                        SubModule = BuildLah.Attachment.Models.AttachmentSubModule.VendorInvoice,
                        ContentCategory = null,
                        FolderId = null
                    };

                    var uploadResult = await _attachmentService.CreateAttachmentAsync(uploadRequest, tenantId, userId, userFullName);
                    if (uploadResult.Result != Result.Succeeded || uploadResult.Data == null)
                    {
                        _tenantUow.RollbackTransaction();
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_UPLOAD_FAILED.ToString()));
                        return serviceResponse;
                    }

                    // Update vendor invoice with attachment ID
                    vendorInvoice.AttachmentId = uploadResult.Data.Id;
                    vendorInvoice.ModifiedAt = DateTime.UtcNow;
                    await _tenantUow.GetRepository<VendorInvoice>().UpdateAsync(vendorInvoice);
                }

                _tenantUow.CommitTransaction();

                // Load vendor information
                var vendor = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(v => v.Id == vendorInvoice.VendorId);

                // Map to response
                var response = _mapper.Map<VendorInvoiceResponse>(vendorInvoice);
                response.ProjectCode = project.ProjectCode;
                response.ProjectName = project.Lead?.Property?.PropertyName;
                response.VendorName = vendor?.CompanyName;

                // Populate attachment with DisplayUrl and DownloadUrl if available
                if (vendorInvoice.AttachmentId.HasValue)
                {
                    var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(vendorInvoice.AttachmentId.Value);
                    if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                    {
                        response.InvoiceAttachment = attachmentResult.Data;
                    }
                }

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<VendorInvoiceResponse>> GetVendorInvoiceByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<VendorInvoiceResponse>();

            try
            {
                var invoice = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .Include(vi => vi.Project)
                    .Include(vi => vi.Category)
                    .Include(vi => vi.Payments)
                    .Include(vi => vi.Rows)
                    .Include(vi => vi.Attachment)
                    .FirstOrDefaultAsync(vi => vi.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Load vendor information
                var vendor = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(v => v.Id == invoice.VendorId);

                var response = _mapper.Map<VendorInvoiceResponse>(invoice);
                response.ProjectCode = invoice.Project.ProjectCode;
                response.ProjectName = invoice.Project.Lead?.Property?.PropertyName;
                response.VendorName = vendor?.CompanyName;

                // Populate attachment with DisplayUrl and DownloadUrl if available
                if (invoice.AttachmentId.HasValue)
                {
                    var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(invoice.AttachmentId.Value);
                    if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                    {
                        response.InvoiceAttachment = attachmentResult.Data;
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

        public async Task<ServiceResponse<PagedList<VendorInvoiceListingResponse>>> GetAllVendorInvoicesAsync(Guid projectId, GetVendorInvoicesRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<VendorInvoiceListingResponse>>();

            try
            {
                var query = _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .Include(vi => vi.Project)
                    .Include(vi => vi.Category)
                    .Where(vi => vi.ProjectId == projectId)
                    .AsQueryable();

                if (request.VendorId.HasValue)
                {
                    query = query.Where(vi => vi.VendorId == request.VendorId.Value);
                }

                if (request.Status.HasValue)
                {
                    query = query.Where(vi => vi.Status == request.Status.Value);
                }

                if (request.IsOverdue.HasValue && request.IsOverdue.Value)
                {
                    query = query.Where(vi =>
                        vi.DueDate.HasValue &&
                        vi.DueDate.Value.Date < DateTime.UtcNow.Date &&
                        vi.Status != InvoiceStatus.FullyPaid &&
                        vi.Status != InvoiceStatus.Voided);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(vi => vi.DateInvoiced >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(vi => vi.DateInvoiced <= request.ToDate.Value);
                }

                // Get total count
                var totalCount = await query.CountAsync();

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderByDescending(vi => vi.CreatedAt);
                }

                // Apply pagination and ordering
                var invoices = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Get unique vendor IDs
                var vendorIds = invoices.Select(i => i.VendorId).Distinct().ToList();

                // Load vendor information
                var vendors = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .Where(v => vendorIds.Contains(v.Id))
                    .ToListAsync();

                var vendorDict = vendors.ToDictionary(v => v.Id, v => v.CompanyName);

                // Map to response
                var responses = invoices.Select(invoice => new VendorInvoiceListingResponse
                {
                    Id = invoice.Id,
                    ProjectCode = invoice.Project?.ProjectCode,
                    PropertyName = invoice.Project?.Lead?.Property?.PropertyName,
                    VendorName = vendorDict.ContainsKey(invoice.VendorId) ? vendorDict[invoice.VendorId] : null,
                    AmountInvoiced = invoice.TotalAmount,
                    AmountPaid = invoice.PaidAmount,
                    DateInvoiced = invoice.DateInvoiced,
                    Status = invoice.Status
                }).ToList();

                serviceResponse.Data = new PagedList<VendorInvoiceListingResponse>(responses, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<VendorInvoiceResponse>> UpdateVendorInvoiceAsync(Guid id, UpdateVendorInvoiceRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<VendorInvoiceResponse>();

            // Validate
            var validator = new UpdateVendorInvoiceRequestValidator();
            var validationResult = await validator.ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                validationResult.Errors.ForEach(error => serviceResponse.AddError(_errorMessages.BadRequest(error.ErrorMessage)));
                return serviceResponse;
            }

            try
            {
                var invoice = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(false)
                    .Include(vi => vi.Project)
                    .Include(vi => vi.Rows)
                    .FirstOrDefaultAsync(vi => vi.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Only allow updates if status is Draft
                if (invoice.Status != InvoiceStatus.Draft)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CANNOT_UPDATE_NON_DRAFT.ToString()));
                    return serviceResponse;
                }

                // Validate CategoryId belongs to the vendor (if provided)
                if (request.CategoryId.HasValue)
                {
                    var vendorCategory = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplierCategory>()
                        .Table(true)
                        .FirstOrDefaultAsync(vsc => vsc.VendorSupplier.Id == invoice.VendorId &&
                                                    vsc.Category.Id == request.CategoryId.Value);

                    if (vendorCategory == null)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NOT_BELONG_TO_VENDOR.ToString()));
                        return serviceResponse;
                    }
                }

                // Validate rows
                if (request.Rows == null || !request.Rows.Any())
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("At least one invoice row is required"));
                    return serviceResponse;
                }

                // Delete existing rows
                foreach (var existingRow in invoice.Rows.ToList())
                {
                    await _tenantUow.GetRepository<VendorInvoiceRow>().DeleteAsync(existingRow);
                }

                // Calculate amounts from rows and create new rows
                decimal subTotal = 0;
                decimal totalTax = 0;

                foreach (var rowRequest in request.Rows)
                {
                    var rowSubTotal = rowRequest.Quantity * rowRequest.Rate;
                    var rowTaxAmount = rowSubTotal * (rowRequest.TaxPercentage / 100);
                    var rowAmount = rowSubTotal + rowTaxAmount;

                    subTotal += rowSubTotal;
                    totalTax += rowTaxAmount;

                    var row = new VendorInvoiceRow
                    {
                        Id = Guid.NewGuid(),
                        VendorInvoiceId = invoice.Id,
                        VendorSupplierId = invoice.VendorId,
                        RowNumber = rowRequest.RowNumber,
                        ItemName = rowRequest.ItemName,
                        ItemDescription = rowRequest.ItemDescription,
                        Quantity = rowRequest.Quantity,
                        Rate = rowRequest.Rate,
                        TaxPercentage = rowRequest.TaxPercentage,
                        TaxAmount = rowTaxAmount,
                        SubTotal = rowSubTotal,
                        Amount = rowAmount
                    };

                    await _tenantUow.GetRepository<VendorInvoiceRow>().InsertAsync(row);
                }

                // Calculate discount amount from percentage if provided
                decimal discountAmount = request.LumpSumDiscountAmount ?? 0;
                decimal discountPercentage = request.LumpSumDiscountPercentage ?? 0;

                if (request.LumpSumDiscountPercentage.HasValue && !request.LumpSumDiscountAmount.HasValue)
                {
                    discountAmount = subTotal * (request.LumpSumDiscountPercentage.Value / 100);
                }

                // Calculate final total amount
                var totalAmount = subTotal - discountAmount + totalTax;

                // Update invoice fields
                invoice.CategoryId = request.CategoryId;
                invoice.DateInvoiced = request.DateInvoiced;
                invoice.DueDate = request.DueDate;
                invoice.SubTotal = subTotal;
                invoice.DiscountPercentage = discountPercentage;
                invoice.DiscountAmount = discountAmount;
                invoice.TotalTax = totalTax;
                invoice.TotalAmount = totalAmount;
                invoice.OutstandingAmount = totalAmount - invoice.PaidAmount;
                invoice.Remarks = request.Remarks;
                invoice.ModifiedAt = DateTime.UtcNow;

                // Handle attachment upload if provided
                if (request.InvoiceAttachment != null)
                {
                    _tenantUow.BeginTransaction();

                    var uploadRequest = new CreateAttachmentRequest
                    {
                        File = request.InvoiceAttachment,
                        ReferenceId = invoice.Id,
                        Module = BuildLah.Attachment.Models.AttachmentModule.Payment,
                        SubModule = BuildLah.Attachment.Models.AttachmentSubModule.VendorInvoice,
                        ContentCategory = null,
                        FolderId = null
                    };

                    var uploadResult = await _attachmentService.CreateAttachmentAsync(uploadRequest, tenantId, userId, userFullName);
                    if (uploadResult.Result != Result.Succeeded || uploadResult.Data == null)
                    {
                        _tenantUow.RollbackTransaction();
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_UPLOAD_FAILED.ToString()));
                        return serviceResponse;
                    }

                    invoice.AttachmentId = uploadResult.Data.Id;
                }

                await _tenantUow.GetRepository<VendorInvoice>().UpdateAsync(invoice);

                // Commit transaction if attachment was uploaded
                if (request.InvoiceAttachment != null)
                {
                    _tenantUow.CommitTransaction();
                }

                // Map to response
                var response = _mapper.Map<VendorInvoiceResponse>(invoice);
                response.ProjectCode = invoice.Project.ProjectCode;
                response.ProjectName = invoice.Project.Lead?.Property?.PropertyName;

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<VendorInvoiceResponse>> IssueVendorInvoiceAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<VendorInvoiceResponse>();

            try
            {
                var invoice = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(false)
                    .Include(vi => vi.Project)
                    .Include(vi => vi.Category)
                    .Include(vi => vi.Rows)
                    .Include(vi => vi.Attachment)
                    .FirstOrDefaultAsync(vi => vi.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (invoice.Status != InvoiceStatus.Draft)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVOICE_ALREADY_ISSUED.ToString()));
                    return serviceResponse;
                }

                invoice.Status = InvoiceStatus.Issued;
                invoice.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<VendorInvoice>().UpdateAsync(invoice);

                // Load vendor information
                var vendor = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(v => v.Id == invoice.VendorId);

                var response = _mapper.Map<VendorInvoiceResponse>(invoice);
                response.ProjectCode = invoice.Project.ProjectCode;
                response.ProjectName = invoice.Project.Lead?.Property?.PropertyName;
                response.VendorName = vendor?.CompanyName;

                // Populate attachment with DisplayUrl and DownloadUrl if available
                if (invoice.AttachmentId.HasValue)
                {
                    var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(invoice.AttachmentId.Value);
                    if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                    {
                        response.InvoiceAttachment = attachmentResult.Data;
                    }
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> VoidVendorInvoiceAsync(Guid id, VoidInvoiceRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var invoice = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(false)
                    .Include(vi => vi.Payments)
                    .FirstOrDefaultAsync(vi => vi.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if invoice has payments
                if (invoice.Payments.Any(p => !p.IsDeleted))
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CANNOT_VOID_PAID_INVOICE.ToString()));
                    return serviceResponse;
                }

                // Void the invoice
                invoice.Status = InvoiceStatus.Voided;
                invoice.VoidReason = request.Reason;
                invoice.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<VendorInvoice>().UpdateAsync(invoice);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<VendorInvoiceResponse>> GetCurrentActiveInvoiceAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<VendorInvoiceResponse>();

            try
            {
                // Get the current active vendor invoice (Issued or PartiallyPaid status)
                // There should only be one active invoice at a time for vendors to receive payments
                var invoice = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .Include(vi => vi.Project)
                    .Include(vi => vi.Category)
                    .Include(vi => vi.Payments)
                    .Include(vi => vi.Rows)
                    .Include(vi => vi.Attachment)
                    .Where(vi => vi.ProjectId == projectId &&
                               (vi.Status == InvoiceStatus.Issued || vi.Status == InvoiceStatus.PartiallyPaid))
                    .OrderByDescending(vi => vi.DateInvoiced)
                    .FirstOrDefaultAsync();

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_NO_ACTIVE_INVOICE.ToString()));
                    return serviceResponse;
                }

                // Load vendor information
                var vendor = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(v => v.Id == invoice.VendorId);

                var response = _mapper.Map<VendorInvoiceResponse>(invoice);
                response.ProjectCode = invoice.Project.ProjectCode;
                response.ProjectName = invoice.Project.Lead?.Property?.PropertyName;
                response.VendorName = vendor?.CompanyName;

                // Populate attachment with DisplayUrl and DownloadUrl if available
                if (invoice.AttachmentId.HasValue)
                {
                    var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(invoice.AttachmentId.Value);
                    if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                    {
                        response.InvoiceAttachment = attachmentResult.Data;
                    }
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<VendorInvoiceListingResponse>>> GetVendorInvoiceListingByVendorIdAsync(
            GetVendorInvoicesByVendorIdRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<VendorInvoiceListingResponse>>();

            try
            {
                // Build base query with necessary joins - filter by VendorId across all projects
                var query = _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .Include(vi => vi.Project)
                        .ThenInclude(p => p.Lead)
                            .ThenInclude(l => l.Property)
                    .Where(vi => vi.VendorId == request.VendorId)
                    .AsQueryable();

                // Apply optional filters
                if (request.ProjectId.HasValue)
                {
                    query = query.Where(vi => vi.ProjectId == request.ProjectId.Value);
                }

                if (request.Status.HasValue)
                {
                    query = query.Where(vi => vi.Status == request.Status.Value);
                }

                if (request.IsOverdue.HasValue && request.IsOverdue.Value)
                {
                    query = query.Where(vi =>
                        vi.DueDate.HasValue &&
                        vi.DueDate.Value.Date < DateTime.UtcNow.Date &&
                        vi.Status != InvoiceStatus.FullyPaid &&
                        vi.Status != InvoiceStatus.Voided);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(vi => vi.DateInvoiced >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(vi => vi.DateInvoiced <= request.ToDate.Value);
                }

                // Get total count before pagination
                var totalCount = await query.CountAsync();

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else {
                    query = query
                        .OrderByDescending(vi => vi.CreatedAt);
                }

                // Apply ordering and pagination
                var invoices = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Load vendor information
                var vendor = await _tenantUow.GetRepository<BuildLah.ThirdParty.Domains.VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(v => v.Id == request.VendorId);

                var vendorName = vendor?.CompanyName;

                // Map to response DTOs
                var responses = invoices.Select(invoice => new VendorInvoiceListingResponse
                {
                    Id = invoice.Id,
                    ProjectId = invoice.ProjectId,
                    ProjectCode = invoice.Project?.ProjectCode,
                    PropertyName = invoice.Project?.Lead?.Property?.PropertyName,
                    VendorName = vendorName,
                    AmountInvoiced = invoice.TotalAmount,
                    AmountPaid = invoice.PaidAmount,
                    DateInvoiced = invoice.DateInvoiced,
                    Status = invoice.Status
                }).ToList();

                serviceResponse.Data = new PagedList<VendorInvoiceListingResponse>(
                    responses,
                    totalCount,
                    request.Skip,
                    request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
            }

            return serviceResponse;
        }
    }
}
