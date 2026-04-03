using AutoMapper;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using BuildLah.Attachment.Services;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using BuildLah.Inventory.Dtos;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.Library.Helper;
using BuildLah.StorageServices.Models;
using BuildLah.StorageServices.Services;
using BuildLah.ThirdParty.Domains;
using BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues;
using BuildLah.ThirdParty.Dtos.CreateCatalogue;
using BuildLah.ThirdParty.Dtos.CreateClient;
using BuildLah.ThirdParty.Dtos.CreateVendorFeedback;
using BuildLah.ThirdParty.Dtos.CreateVendorSupplier;
using BuildLah.ThirdParty.Dtos.ExportVendorSupplier;
using BuildLah.ThirdParty.Dtos.GetCatalogueById;
using BuildLah.ThirdParty.Dtos.GetCatalogueList;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackById;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackList;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierById;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierList;
using BuildLah.ThirdParty.Dtos.UpdateCatalogue;
using BuildLah.ThirdParty.Dtos.UpdateClient;
using BuildLah.ThirdParty.Dtos.UpdateVendorFeedback;
using BuildLah.ThirdParty.Dtos.UpdateVendorSupplier;
using BuildLah.ThirdParty.Dtos.Validators;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System.Data;

namespace BuildLah.ThirdParty.Services
{
    public class ThirdPartyService : IThirdPartyService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessages;
        private readonly IMapper _mapper;
        private readonly IAttachmentService _attachmentService;
        private readonly IStorageService _storageService;
        private readonly AttachmentSettings _attachmentSettings;

        public ThirdPartyService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessages,
            IMapper mapper,
            IAttachmentService attachmentService,
            IStorageService storageService,
            IOptionsMonitor<AttachmentSettings> attachmentSettings)
        {
            _tenantUow = tenantUow;
            _errorMessages = errorMessages;
            _mapper = mapper;
            _attachmentService = attachmentService;
            _storageService = storageService;
            _attachmentSettings = attachmentSettings.CurrentValue;
        }

        #region Client Methods

        public async Task<ServiceResponse<CreateClientResponse>> CreateClientAsync(CreateClientRequest request)
        {
            var serviceResponse = new ServiceResponse<CreateClientResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateClientRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var client = _mapper.Map<Client>(request);
                client.PhoneNumber = PhoneNumberHelper.FormatPhoneNumber(request.PhoneNumber, request.CountryCode);

                await _tenantUow.GetRepository<Client>().InsertAsync(client);

                serviceResponse.Data = _mapper.Map<CreateClientResponse>(client);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<UpdateClientResponse>> UpdateClientAsync(UpdateClientRequest request)
        {
            var serviceResponse = new ServiceResponse<UpdateClientResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateClientRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var existingClient = await _tenantUow.GetRepository<Client>()
                    .Table(false)
                    .FirstOrDefaultAsync(c => c.Id == request.Id);

                if (existingClient == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                _mapper.Map(request, existingClient);
                existingClient.PhoneNumber = PhoneNumberHelper.FormatPhoneNumber(request.PhoneNumber, request.CountryCode);

                await _tenantUow.GetRepository<Client>().UpdateAsync(existingClient);

                serviceResponse.Data = _mapper.Map<UpdateClientResponse>(existingClient);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region VendorSupplier Methods

        public async Task<ServiceResponse<CreateVendorSupplierResponse>> CreateVendorSupplierAsync(CreateVendorSupplierRequest request)
        {
            var serviceResponse = new ServiceResponse<CreateVendorSupplierResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateVendorSupplierRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var existingVendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(vs => vs.ContactPerson == request.ContactPerson);

                if (existingVendorSupplier != null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NAME_EXISTS.ToString()));
                    return serviceResponse;
                }

                List<Category> categories = new List<Category>();
                if (request.CategoryIds != null && request.CategoryIds.Any())
                {
                    categories = await _tenantUow.GetRepository<Category>()
                        .Table(false)
                        .Where(c => request.CategoryIds.Contains(c.Id))
                        .ToListAsync();

                    if (categories.Count != request.CategoryIds.Count)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORIES_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                var vendorSupplier = _mapper.Map<VendorSupplier>(request);

                await _tenantUow.GetRepository<VendorSupplier>().InsertAsync(vendorSupplier);

                if (categories.Count != 0)
                {
                    var vendorSupplierCategories = categories.Select(category => new VendorSupplierCategory
                    {
                        VendorSupplier = vendorSupplier,
                        Category = category
                    }).ToList();

                    await _tenantUow.GetRepository<VendorSupplierCategory>().InsertAsync(vendorSupplierCategories);
                }

                serviceResponse.Data = _mapper.Map<CreateVendorSupplierResponse>(vendorSupplier);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> DeleteVendorSupplierAsync(Guid Id)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if(Id.Equals(Guid.Empty))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var existingVendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(false)
                    .FirstOrDefaultAsync(vs => vs.Id == Id);

                if (existingVendorSupplier == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<VendorSupplier>().DeleteAsync(existingVendorSupplier);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<UpdateVendorSupplierResponse>> UpdateVendorSupplierAsync(UpdateVendorSupplierRequest request)
        {
            var serviceResponse = new ServiceResponse<UpdateVendorSupplierResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateVendorSupplierRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var existingVendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(false)
                    .Include(vs => vs.VendorSupplierCategories)
                    .ThenInclude(vsc => vsc.Category)
                    .FirstOrDefaultAsync(vs => vs.Id == request.Id);

                if (existingVendorSupplier == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var nameExists = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(vs => vs.ContactPerson == request.ContactPerson && vs.Id != request.Id);

                if (nameExists != null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NAME_EXISTS.ToString()));
                    return serviceResponse;
                }

                List<Category> categories = new List<Category>();
                if (request.CategoryIds != null && request.CategoryIds.Any())
                {
                    categories = await _tenantUow.GetRepository<Category>()
                        .Table(false)
                        .Where(c => request.CategoryIds.Contains(c.Id))
                        .ToListAsync();

                    if (categories.Count != request.CategoryIds.Count)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORIES_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                _mapper.Map(request, existingVendorSupplier);

                var existingCategories = await _tenantUow.GetRepository<VendorSupplierCategory>()
                    .Table(false)
                    .Where(vsc => vsc.VendorSupplier.Id == request.Id)
                    .ToListAsync();

                if (existingCategories.Any())
                {
                    await _tenantUow.GetRepository<VendorSupplierCategory>().DeleteAsync(existingCategories);
                }

                if (categories.Any())
                {
                    var vendorSupplierCategories = categories.Select(category => new VendorSupplierCategory
                    {
                        VendorSupplier = existingVendorSupplier,
                        Category = category
                    }).ToList();

                    await _tenantUow.GetRepository<VendorSupplierCategory>().InsertAsync(vendorSupplierCategories);
                }

                await _tenantUow.GetRepository<VendorSupplier>().UpdateAsync(existingVendorSupplier);

                existingVendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .Include(vs => vs.VendorSupplierCategories)
                    .ThenInclude(vsc => vsc.Category)
                    .FirstOrDefaultAsync(vs => vs.Id == request.Id);

                serviceResponse.Data = _mapper.Map<UpdateVendorSupplierResponse>(existingVendorSupplier);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<VendorSupplierListItem>>> GetVendorSupplierListAsync(GetVendorSupplierListRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<VendorSupplierListItem>>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new GetVendorSupplierListRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var query = _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .Include(vs => vs.VendorSupplierCategories)
                    .ThenInclude(vsc => vsc.Category)
                    .AsQueryable();

                // Apply filters using Keywords from PagedRequest instead of SearchTerm
                if (!string.IsNullOrWhiteSpace(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(vs =>
                        vs.ContactPerson.ToLower().Contains(keywords) ||
                        vs.CompanyName.ToLower().Contains(keywords));
                }

                if (request.CategoryIds != null && request.CategoryIds.Count != 0)
                {
                    query = query.Where(vs => vs.VendorSupplierCategories
                        .Any(vsc => request.CategoryIds.Contains(vsc.Category.Id)));
                }

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderByDescending(vs => vs.CreatedAt);
                }

                var totalCount = await query.CountAsync();

                var vendorSuppliers = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                var mappedData = _mapper.Map<List<VendorSupplierListItem>>(vendorSuppliers);
                serviceResponse.Data = new PagedList<VendorSupplierListItem>(mappedData, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<List<VendorSupplierListItem>>> GetAllVendorSuppliersAsync()
        {
            var serviceResponse = new ServiceResponse<List<VendorSupplierListItem>>();

            try
            {
                var vendorSuppliers = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .Include(vs => vs.VendorSupplierCategories)
                    .ThenInclude(vsc => vsc.Category)
                    .OrderBy(vs => vs.CompanyName)
                    .ToListAsync();

                var mappedData = _mapper.Map<List<VendorSupplierListItem>>(vendorSuppliers);
                serviceResponse.Data = mappedData;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetVendorSupplierByIdResponse>> GetVendorSupplierByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<GetVendorSupplierByIdResponse>();

            if(id.Equals(Guid.Empty))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var vendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .Include(vs => vs.VendorSupplierCategories)
                    .ThenInclude(vsc => vsc.Category)
                    .FirstOrDefaultAsync(vs => vs.Id == id);

                if (vendorSupplier == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                serviceResponse.Data = _mapper.Map<GetVendorSupplierByIdResponse>(vendorSupplier);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<byte[]>> ExportVendorSuppliers(GetVendorSupplierListRequest request)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            var vendorSupplierQuery = _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .Include(vs => vs.VendorSupplierCategories)
                    .ThenInclude(vsc => vsc.Category)
                    .AsQueryable();

            // Apply same filters as GetVendorSupplierListAsync - using Keywords instead of SearchTerm
            if (!string.IsNullOrEmpty(request.Keywords))
            {
                var keywords = request.Keywords.ToLower();
                vendorSupplierQuery = vendorSupplierQuery.Where(vs =>
                    vs.ContactPerson.ToLower().Contains(keywords) ||
                    vs.CompanyName.ToLower().Contains(keywords));
            }

            if (request.CategoryIds != null && request.CategoryIds.Count != 0)
            {
                vendorSupplierQuery = vendorSupplierQuery.Where(vs => vs.VendorSupplierCategories
                    .Any(vsc => request.CategoryIds.Contains(vsc.Category.Id)));
            }

            vendorSupplierQuery = vendorSupplierQuery.OrderByDescending(e => e.CreatedAt);

            var vendorSuppliers = await vendorSupplierQuery.ToListAsync();

            if (vendorSuppliers.Count == 0)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var vendorSupplierResponses = _mapper.Map<List<ExportVendorSupplierModel>>(vendorSuppliers);

            var excelData = ConstructExcel(vendorSupplierResponses);
            serviceResponse.Data = excelData;

            return serviceResponse;
        }

        private DataTable ConstructDataTable(List<ExportVendorSupplierModel> vendorSuppliers)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("No.", typeof(int));
            dataTable.Columns.Add("Vendor/Supplier Name");
            dataTable.Columns.Add("Contact Number");
            dataTable.Columns.Add("Company Name");
            dataTable.Columns.Add("Categories");
            dataTable.Columns.Add("Vendor/Supplier Created Date", typeof(DateTime));
            dataTable.Columns.Add("Vendor/Supplier Modified Date", typeof(DateTime));

            for (int i = 0; i < vendorSuppliers.Count(); i++)
            {
                var vendorSupplier = vendorSuppliers[i];

                var columns = new List<object>
                {
                    i + 1,
                    vendorSupplier.ContactPerson,
                    vendorSupplier.PhoneNumber,
                    vendorSupplier.CompanyName,
                    vendorSupplier.CategoryNames,
                    vendorSupplier.CreatedAt,
                    (vendorSupplier.ModifiedAt != null && vendorSupplier.ModifiedAt.HasValue) ? vendorSupplier.ModifiedAt.Value : (DateTime?)null
                };

                dataTable.Rows.Add(columns.ToArray());
            }

            return dataTable;
        }

        private byte[] ConstructExcel(List<ExportVendorSupplierModel> vendorSupplier)
        {
            var dataTable = ConstructDataTable(vendorSupplier);

            using (var xLWorkbook = new XLWorkbook())
            {
                var ws = xLWorkbook.Worksheets.Add();
                int startRowNumber = 1;
                int startColumnNumber = 1;

                var tableStartCell = ws.Cell(startRowNumber, startColumnNumber);
                var xlTable = tableStartCell.InsertTable(dataTable);
                xlTable.Theme = XLTableTheme.None;
                xlTable.SetShowAutoFilter(false);
                xlTable.Style.Border.SetInsideBorder(XLBorderStyleValues.Thin);
                xlTable.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);
                xlTable.HeadersRow().AddToNamed("tableHeader");
                xlTable.Column(6).Style.DateFormat.SetFormat("dd/mm/yyyy");
                xlTable.Column(7).Style.DateFormat.SetFormat("dd/mm/yyyy");

                ws.Columns().AdjustToContents();

                using (var ms = new MemoryStream())
                {
                    xLWorkbook.SaveAs(ms);
                    return ms.ToArray();
                }
            }
        }

        #endregion

        #region Catalogue Methods

        public async Task<ServiceResponse<CreateCatalogueResponse>> CreateCatalogueAsync(CreateCatalogueRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<CreateCatalogueResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateCatalogueRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Verify vendor supplier exists
                var vendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(vs => vs.Id == request.VendorSupplierId && !vs.IsDeleted);

                if (vendorSupplier == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var tempReferenceId = Guid.NewGuid();
                var attachmentRequest = new CreateAttachmentRequest
                {
                    File = request.File,
                    ReferenceId = tempReferenceId,
                    Module = AttachmentModule.ThirdParty,
                    SubModule = AttachmentSubModule.Catalogue,
                    ContentCategory = DetermineContentCategoryByContentType(request.File.ContentType)
                };

                var attachmentResult = await _attachmentService.CreateAttachmentAsync(attachmentRequest, tenantId, userId, userFullName);
                if (attachmentResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(attachmentResult.Error);
                    return serviceResponse;
                }

                // Step 2: Create catalogue with the created attachment ID
                var catalogue = new Catalogue
                {
                    VendorSupplierId = request.VendorSupplierId,
                    Name = request.Name,
                    AttachmentId = attachmentResult.Data.Id,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<Catalogue>().InsertAsync(catalogue);

                // Step 3: Update attachment's ReferenceId with the created catalogue ID
                var attachment = await _tenantUow.GetRepository<BuildLah.Attachment.Domains.Attachment>()
                    .Table(false)
                    .FirstOrDefaultAsync(a => a.Id == attachmentResult.Data.Id);

                if (attachment != null)
                {
                    attachment.ReferenceId = catalogue.Id;
                    await _tenantUow.GetRepository<BuildLah.Attachment.Domains.Attachment>().UpdateAsync(attachment);
                }

                var response = _mapper.Map<CreateCatalogueResponse>(catalogue);
                response.Attachment = attachmentResult.Data;

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<UpdateCatalogueResponse>> UpdateCatalogueAsync(UpdateCatalogueRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<UpdateCatalogueResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateCatalogueRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Get existing catalogue
                var catalogue = await _tenantUow.GetRepository<Catalogue>()
                    .Table(false)
                    .Include(c => c.Attachment)
                    .FirstOrDefaultAsync(c => c.Id == request.Id && !c.IsDeleted);

                if (catalogue == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATALOGUE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Update catalogue name
                catalogue.Name = request.Name;
                catalogue.ModifiedAt = DateTime.UtcNow;

                // Store old attachment ID before updating
                var oldAttachmentId = catalogue.AttachmentId;

                // If a new file is provided, update the attachment
                if (request.File != null)
                {
                    // Create new attachment first
                    var attachmentRequest = new CreateAttachmentRequest
                    {
                        File = request.File,
                        ReferenceId = catalogue.Id,
                        Module = AttachmentModule.ThirdParty,
                        SubModule = AttachmentSubModule.Catalogue,
                        ContentCategory = DetermineContentCategoryByContentType(request.File.ContentType)
                    };

                    var attachmentResult = await _attachmentService.CreateAttachmentAsync(attachmentRequest, tenantId, userId, userFullName);
                    if (attachmentResult.Result != Result.Succeeded)
                    {
                        serviceResponse.AddError(attachmentResult.Error);
                        return serviceResponse;
                    }

                    // Update catalogue with new attachment ID
                    catalogue.AttachmentId = attachmentResult.Data.Id;
                }

                // Save the catalogue first
                await _tenantUow.GetRepository<Catalogue>().UpdateAsync(catalogue);

                // Now delete the old attachment if a new one was uploaded
                if (request.File != null && oldAttachmentId != Guid.Empty)
                {
                    await _attachmentService.DeleteAttachmentAsync(oldAttachmentId);
                }

                // Get fresh attachment with SAS URL
                var finalAttachmentResult = await _attachmentService.GetAttachmentByIdAsync(catalogue.AttachmentId);

                var response = _mapper.Map<UpdateCatalogueResponse>(catalogue);
                if (finalAttachmentResult.Result == Result.Succeeded)
                {
                    response.Attachment = finalAttachmentResult.Data;
                }

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> DeleteCatalogueAsync(Guid catalogueId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (catalogueId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var catalogue = await _tenantUow.GetRepository<Catalogue>()
                    .Table(false)
                    .FirstOrDefaultAsync(c => c.Id == catalogueId && !c.IsDeleted);

                if (catalogue == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATALOGUE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Delete attachment first
                await _attachmentService.DeleteAttachmentAsync(catalogue.AttachmentId);

                // Soft delete catalogue
                await _tenantUow.GetRepository<Catalogue>().DeleteAsync(catalogue);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<BulkDeleteCataloguesResponse>> BulkDeleteCataloguesAsync(BulkDeleteCataloguesRequest request)
        {
            var serviceResponse = new ServiceResponse<BulkDeleteCataloguesResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new BulkDeleteCataloguesRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var bulkResponse = new BulkDeleteCataloguesResponse
            {
                TotalCatalogues = request.CatalogueIds.Count,
                Results = new List<BulkDeleteCatalogueResult>()
            };

            try
            {
                foreach (var catalogueId in request.CatalogueIds)
                {
                    var result = new BulkDeleteCatalogueResult
                    {
                        CatalogueId = catalogueId,
                        Success = false
                    };

                    try
                    {
                        var deleteResponse = await DeleteCatalogueAsync(catalogueId);

                        if (deleteResponse.Result == Result.Succeeded)
                        {
                            result.Success = true;
                            bulkResponse.SuccessCount++;
                        }
                        else
                        {
                            result.Success = false;
                            result.ErrorMessage = deleteResponse.Error?.Messages?.FirstOrDefault()?.Message ?? "Delete failed";
                            bulkResponse.FailureCount++;
                        }
                    }
                    catch (Exception ex)
                    {
                        result.Success = false;
                        result.ErrorMessage = $"Exception: {ex.Message}";
                        bulkResponse.FailureCount++;
                    }

                    bulkResponse.Results.Add(result);
                }

                serviceResponse.Data = bulkResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<CatalogueListItem>>> GetCatalogueListAsync(GetCatalogueListRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<CatalogueListItem>>();

            if (request == null || request.VendorSupplierId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var query = _tenantUow.GetRepository<Catalogue>()
                    .Table(true)
                    .Include(c => c.Attachment)
                    .Where(c => c.VendorSupplierId == request.VendorSupplierId && !c.IsDeleted)
                    .AsQueryable();

                // Apply search filter if keywords provided
                if (!string.IsNullOrWhiteSpace(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(c =>
                        c.Name.ToLower().Contains(keywords) ||
                        c.Attachment.OriginalFileName.ToLower().Contains(keywords));
                }

                // Default ordering by creation date
                query = query.OrderByDescending(c => c.CreatedAt);

                // Apply custom ordering if specified
                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var totalCount = await query.CountAsync();

                var catalogues = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                var catalogueList = _mapper.Map<List<CatalogueListItem>>(catalogues);

                foreach (var catalogueItem in catalogueList)
                {
                    var catalogue = catalogues.FirstOrDefault(c => c.Id == catalogueItem.Id);
                    if (catalogue != null && catalogue.AttachmentId != Guid.Empty)
                    {
                        var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(catalogue.AttachmentId);
                        if (attachmentResult.Result == Result.Succeeded && attachmentResult.Data != null)
                        {
                            catalogueItem.Attachment = attachmentResult.Data;
                        }
                    }
                }

                serviceResponse.Data = new PagedList<CatalogueListItem>(catalogueList, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetCatalogueByIdResponse>> GetCatalogueByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<GetCatalogueByIdResponse>();

            if (id == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var catalogue = await _tenantUow.GetRepository<Catalogue>()
                    .Table(true)
                    .Include(c => c.Attachment)
                    .FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);

                if (catalogue == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATALOGUE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get fresh attachment with SAS URL
                var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(catalogue.AttachmentId);

                var response = _mapper.Map<GetCatalogueByIdResponse>(catalogue);
                if (attachmentResult.Result == Result.Succeeded)
                {
                    response.Attachment = attachmentResult.Data;
                }

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region VendorFeedback Methods

        public async Task<ServiceResponse<CreateVendorFeedbackResponse>> CreateVendorFeedbackAsync(
            CreateVendorFeedbackRequest request,
            Guid userId)
        {
            var serviceResponse = new ServiceResponse<CreateVendorFeedbackResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateVendorFeedbackRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Verify vendor supplier exists
                var vendorSupplier = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(vs => vs.Id == request.VendorSupplierId && !vs.IsDeleted);

                if (vendorSupplier == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var feedback = new VendorFeedback
                {
                    VendorSupplierId = request.VendorSupplierId,
                    Comment = request.Comment,
                    CreatedBy = userId,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<VendorFeedback>().InsertAsync(feedback);

                serviceResponse.Data = _mapper.Map<CreateVendorFeedbackResponse>(feedback);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<UpdateVendorFeedbackResponse>> UpdateVendorFeedbackAsync(UpdateVendorFeedbackRequest request, Guid userId, bool isAdmin)
        {
            var serviceResponse = new ServiceResponse<UpdateVendorFeedbackResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateVendorFeedbackRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var feedback = await _tenantUow.GetRepository<VendorFeedback>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == request.Id);

                if (feedback == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FEEDBACK_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if user is the owner or admin
                if (feedback.CreatedBy != userId && !isAdmin)
                {
                    serviceResponse.AddError(_errorMessages.Forbidden(ErrorCode.ERR_UNAUTHORIZED_ACTION.ToString()));
                    return serviceResponse;
                }

                feedback.Comment = request.Comment;
                feedback.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<VendorFeedback>().UpdateAsync(feedback);

                serviceResponse.Data = _mapper.Map<UpdateVendorFeedbackResponse>(feedback);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> DeleteVendorFeedbackAsync(Guid feedbackId, Guid userId, bool isAdmin)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (feedbackId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var feedback = await _tenantUow.GetRepository<VendorFeedback>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == feedbackId);

                if (feedback == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FEEDBACK_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if user is the owner or admin
                if (feedback.CreatedBy != userId && !isAdmin)
                {
                    serviceResponse.AddError(_errorMessages.Forbidden(ErrorCode.ERR_UNAUTHORIZED_ACTION.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<VendorFeedback>().DeleteAsync(feedback);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<VendorFeedbackListItem>>> GetVendorFeedbackListAsync(GetVendorFeedbackListRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<VendorFeedbackListItem>>();

            if (request == null || request.VendorSupplierId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_SUPPLIER_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var query = _tenantUow.GetRepository<VendorFeedback>()
                    .Table(false)
                    .Include(f => f.Author)
                    .Where(f => f.VendorSupplierId == request.VendorSupplierId)
                    .OrderBy(f => f.CreatedAt)
                    .AsQueryable();

                // Apply search filter if keywords provided
                if (!string.IsNullOrWhiteSpace(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(f => f.Comment.ToLower().Contains(keywords));
                }

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderByDescending(f => f.CreatedAt);
                }               

                var totalCount = await query.CountAsync();

                var feedbacks = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Collect unique profile attachment IDs
                var profileAttachmentIds = feedbacks
                    .Where(f => f.Author.ProfileAttachmentId.HasValue)
                    .Select(f => f.Author.ProfileAttachmentId.Value)
                    .Distinct()
                    .ToList();

                // Single query to fetch all attachments
                var attachments = await _tenantUow.GetRepository<Attachment.Domains.Attachment>()
                    .Table(true)
                    .Where(a => profileAttachmentIds.Contains(a.Id))
                    .ToDictionaryAsync(a => a.Id, a => a);

                var profilePictureDict = new Dictionary<Guid, string>();

                foreach (var feedback in feedbacks)
                {
                    if (feedback.Author.ProfileAttachmentId.HasValue && !profilePictureDict.ContainsKey(feedback.Author.Id))
                    {
                        if (attachments.TryGetValue(feedback.Author.ProfileAttachmentId.Value, out var attachment))
                        {
                            var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                _attachmentSettings.ContainerName,
                                attachment.BlobPath,
                                TimeSpan.FromHours(1),
                                attachment.ContentType,
                                null);

                            if (displayResult == SASResult.Successful)
                            {
                                profilePictureDict[feedback.Author.Id] = displayUri.ToString();
                            }
                        }
                    }
                }

                // Map to DTOs
                var mappedData = feedbacks.Select(feedback =>
                {
                    var data = _mapper.Map<VendorFeedbackListItem>(feedback);
                    data.AuthorProfileImageUrl = profilePictureDict.ContainsKey(feedback.Author.Id) ? profilePictureDict.GetValueOrDefault(feedback.Author.Id) : null;
                    return data;
                }).ToList();

                serviceResponse.Data = new PagedList<VendorFeedbackListItem>(mappedData, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetVendorFeedbackByIdResponse>> GetVendorFeedbackByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<GetVendorFeedbackByIdResponse>();

            if (id == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var feedback = await _tenantUow.GetRepository<VendorFeedback>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == id);

                if (feedback == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FEEDBACK_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                serviceResponse.Data = _mapper.Map<GetVendorFeedbackByIdResponse>(feedback);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Vendor Categories

        public async Task<ServiceResponse<List<GetCategoryResponse>>> GetVendorCategoriesAsync(Guid vendorId)
        {
            var serviceResponse = new ServiceResponse<List<GetCategoryResponse>>();

            if (vendorId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                // Check if vendor exists
                var vendor = await _tenantUow.GetRepository<VendorSupplier>()
                    .Table(true)
                    .FirstOrDefaultAsync(v => v.Id == vendorId);

                if (vendor == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_VENDOR_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get categories associated with this vendor through VendorSupplierCategory junction table
                var categories = await _tenantUow.GetRepository<VendorSupplierCategory>()
                    .Table(true)
                    .Include(vsc => vsc.Category)
                    .Include(vsc => vsc.VendorSupplier)
                    .Where(vsc => vsc.VendorSupplier.Id == vendorId)
                    .Select(vsc => vsc.Category)
                    .OrderBy(c => c.DisplayOrder)
                    .ThenBy(c => c.Name)
                    .ToListAsync();

                var response = categories.Select(c => new GetCategoryResponse
                {
                    Id = c.Id,
                    Name = c.Name,
                    DisplayOrder = c.DisplayOrder,
                    CreatedAt = c.CreatedAt,
                    ModifiedAt = c.ModifiedAt
                }).ToList();

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Private Helper Methods

        private static string DetermineContentCategoryByContentType(string contentType)
        {
            return contentType?.StartsWith("image/", StringComparison.OrdinalIgnoreCase) == true
                ? ContentCategoryType.Photos.ToString()
                : ContentCategoryType.Documents.ToString();
        }

        #endregion
    }
}