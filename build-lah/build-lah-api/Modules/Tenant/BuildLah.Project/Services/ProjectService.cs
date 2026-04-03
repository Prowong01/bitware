using AutoMapper;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using BuildLah.Attachment.Services;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Notification.Services;
using BuildLah.Data.Core;
using BuildLah.Inventory.Models;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Dtos.Validators;
using BuildLah.Project.Models;
using BuildLah.Project.Validators;
using BuildLah.StorageServices.Models;
using BuildLah.StorageServices.Services;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Models;
using BuildLah.Tenant.Services;
using BuildLah.TenantLog.Services;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System.Data;
using System.Text.Json;

namespace BuildLah.Project.Services
{
    public class ProjectService : IProjectService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessage;
        private readonly ITenantLogService _tenantLogService;
        private readonly IStorageService _storageService;
        private readonly IAttachmentService _attachmentService;
        private readonly IDocumentPrefixSettingsService _documentPrefixSettingsService;
        private readonly INotificationService _notificationService;
        private readonly AttachmentSettings _attachmentSettings;

        private readonly string _storageContainerName;
        private readonly string _storageBlobUrl;
        private readonly string _webClientBaseUrl;

        public ProjectService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessage,
            ITenantLogService tenantLogService,
            IStorageService storageService,
            IAttachmentService attachmentService,
            IDocumentPrefixSettingsService documentPrefixSettingsService,
            INotificationService notificationService,
            IOptionsMonitor<AppSettings> appSettings,
            IOptionsMonitor<AttachmentSettings> attachmentSettings)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessage = errorMessage;
            _tenantLogService = tenantLogService;
            _storageService = storageService;
            _attachmentService = attachmentService;
            _documentPrefixSettingsService = documentPrefixSettingsService;
            _notificationService = notificationService;
            _storageContainerName = appSettings.CurrentValue.StorageBlobProfilePictureContainerName;
            _storageBlobUrl = appSettings.CurrentValue.StorageBlobPublicContainerUrl;
            _webClientBaseUrl = appSettings.CurrentValue.WebClientBaseUrl;
            _attachmentSettings = attachmentSettings.CurrentValue;
        }

        #region Quotation
        public async Task<ServiceResponse<PagedList<QuotationListingResponse>>> GetQuotationListingAsync(QuotationListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<QuotationListingResponse>>();

            try
            {
                Guid? leadId = request.LeadId;

                // If ProjectId is provided, get the LeadId from the Project's confirmed quotation
                if (request.ProjectId.HasValue)
                {
                    var project = await _tenantUow.GetRepository<Domains.Project>()
                        .Table(true)
                        .FirstOrDefaultAsync(x => x.Id == request.ProjectId.Value);

                    if (project == null)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }

                    // Get the LeadId from the confirmed quotation
                    var confirmedQuotation = await _tenantUow.GetRepository<Domains.ProjectQuotation>()
                        .Table(true)
                        .FirstOrDefaultAsync(x => x.Id == project.QuotationId);

                    if (confirmedQuotation != null)
                    {
                        leadId = confirmedQuotation.LeadId;
                    }
                }

                if (!leadId.HasValue)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest("LeadId or ProjectId is required"));
                    return serviceResponse;
                }

                var lead = await _tenantUow.GetRepository<Lead.Domains.Lead>()
                    .Table(true)
                    .Include(x => x.Property)
                    .FirstOrDefaultAsync(x => x.Id == leadId.Value);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var query = _tenantUow.GetRepository<Domains.ProjectQuotation>().Table(true).Where(x => x.LeadId == leadId.Value);

                if (request.CreatedFrom.HasValue)
                {
                    query = query.Where(x => x.CreatedAt >= request.CreatedFrom.Value);
                }

                if (request.CreatedTo.HasValue)
                {
                    query = query.Where(x => x.CreatedAt <= request.CreatedTo.Value);
                }

                if (request.Status.HasValue)
                {
                    query = query.Where(x => x.Status == request.Status.Value);
                }

                if (!string.IsNullOrEmpty(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(x => x.QuotationCode.ToLower().Contains(keywords));
                }

                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var totalCount = await query.CountAsync();
                var quotation = await query.Skip(request.Skip).Take(request.Take).ToListAsync();

                var response = _mapper.Map<List<QuotationListingResponse>>(quotation);
                response.ForEach(x => x.PropertyName = lead.Property.PropertyName);
                response.ForEach(x => x.LeadId = leadId.Value);

                // Fetch user information for CreatedByName
                var userIds = quotation.Select(x => x.CreatedBy).Distinct().ToList();
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => userIds.Contains(u.Id))
                    .Select(u => new { u.Id, u.FullName })
                    .ToListAsync();

                var userDict = users.ToDictionary(u => u.Id, u => u.FullName);

                // Populate CreatedByName for each quotation
                foreach (var item in response)
                {
                    var quotationEntity = quotation.First(q => q.Id == item.Id);
                    if (userDict.TryGetValue(quotationEntity.CreatedBy, out var fullName))
                    {
                        item.CreatedByName = fullName;
                    }
                }

                var pagedResponse = new PagedList<QuotationListingResponse>(response, totalCount, request.Skip, request.Take);

                serviceResponse.Data = pagedResponse;
                
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportQuotationsAsync(QuotationListingRequest model)
        {
            var serviceResponse = new ServiceResponse<byte[]>();
            
            try
            {
                var lead = await _tenantUow.GetRepository<Lead.Domains.Lead>()
                    .Table(true)
                    .Include(x => x.Property)
                    .FirstOrDefaultAsync(x => x.Id == model.LeadId);
                
                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var query = _tenantUow.GetRepository<Domains.ProjectQuotation>().Table(true).Where(x => x.LeadId == model.LeadId);

                if (model.CreatedFrom.HasValue)
                {
                    query = query.Where(x => x.CreatedAt >= model.CreatedFrom.Value);
                }

                if (model.CreatedTo.HasValue)
                {
                    query = query.Where(x => x.CreatedAt <= model.CreatedTo.Value);
                }

                if (model.Status.HasValue)
                {
                    query = query.Where(x => x.Status == model.Status.Value);
                }

                if (!string.IsNullOrEmpty(model.Keywords))
                {
                    var keywords = model.Keywords.ToLower();
                    query = query.Where(x => x.QuotationCode.ToLower().Contains(keywords));
                }

                query = query.SmartOrderBy(model.OrderBy, model.IsOrderByDesc);

                var quotations = await query.ToListAsync();

                var exportModels = _mapper.Map<List<ExportQuotationsModel>>(quotations);
                exportModels.ForEach(x =>
                {
                    x.PropertyName = lead.Property.PropertyName;
                    x.Location = lead.Property.Address + "," + lead.Property.PostCode + "," + lead.Property.City + "," + lead.Property.State + "," + lead.Property.Country;
                });

                var excelData = ConstructExcel(exportModels);

                serviceResponse.Data = excelData;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private byte[] ConstructExcel(List<ExportQuotationsModel> quotations)
        {
            var dataTable = ConstructDataTable(quotations);
            using (var xLWorkbook = new XLWorkbook())
            {
                var ws = xLWorkbook.Worksheets.Add();
                ws.Cell(1, 1).InsertTable(dataTable);
                ws.Columns().AdjustToContents();
                using (var stream = new MemoryStream())
                {
                    xLWorkbook.SaveAs(stream);
                    return stream.ToArray();
                }
            }
        }

        private DataTable ConstructDataTable(List<ExportQuotationsModel> quotations)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("Quotation Code", typeof(string));
            dataTable.Columns.Add("Property Name", typeof(string));
            dataTable.Columns.Add("Location", typeof(string));
            dataTable.Columns.Add("Status", typeof(string));
            dataTable.Columns.Add("Amount", typeof(decimal));
            dataTable.Columns.Add("Created At", typeof(DateTime));
            dataTable.Columns.Add("Started At", typeof(DateTime));
            dataTable.Columns.Add("Completed At", typeof(DateTime));

            foreach (var quotation in quotations)
            {
                dataTable.Rows.Add(
                    quotation.QuotationCode,
                    quotation.PropertyName,
                    quotation.Location,
                    quotation.Status,
                    quotation.Amount,
                    quotation.CreatedAt,
                    quotation.StartedAt,
                    quotation.CompletedAt
                );
            }

            return dataTable;
        }
        
        public async Task<ServiceResponse<AddQuotationResponseModel>> AddQuotationAsync(Guid userId, AddQuotationRequestModel request)
        {
            var serviceResponse = new ServiceResponse<AddQuotationResponseModel>();
            try
            {
                _tenantUow.BeginTransaction();
                
                var validateResult = await new AddQuotationModelValidator().ValidateAsync(request);
                if (validateResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validateResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                var lead = await _tenantUow.GetRepository<Lead.Domains.Lead>()
                    .Table(true)
                    .Include(x => x.Property)
                    .FirstOrDefaultAsync(x => x.Id == Guid.Parse(request.LeadId));

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var paymentTerm = await _tenantUow.GetRepository<PaymentTerm>().Table(true).FirstOrDefaultAsync(x => x.Id == request.PaymentTermId);
                if (paymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                ProjectQuotation quotation;

                if (request.QuotationNumber.HasValue)
                {
                    var latest = await _tenantUow.GetRepository<ProjectQuotation>()
                        .Table(true)
                        .Where(x => x.LeadId == lead.Id && x.QuotationNumber == request.QuotationNumber)
                        .OrderByDescending(x => x.RevisionNumber)
                        .FirstOrDefaultAsync();

                    int revision = latest != null ? latest.RevisionNumber + 1 : 0;

                    // Include LeadId in QuotationCode to ensure global uniqueness while maintaining lead-specific numbering
                    var quotationPrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.Quotation);
                    var quotationCode = $"{quotationPrefix}-L{lead.Id.ToString().Substring(0, 8)}-{request.QuotationNumber.Value.ToString("D4")}" + (revision > 0 ? $"-R{revision}" : "");

                    quotation = new ProjectQuotation
                    {
                        QuotationNumber = request.QuotationNumber.Value,
                        RevisionNumber = revision,
                        QuotationCode = quotationCode,
                        IsConfirmed = false,
                        LeadId = lead.Id,
                        Status = QuotationStatus.Draft,
                        CreatedBy = userId,
                        CreatedAt = DateTime.UtcNow,
                        DiscountAmount = request.TotalDiscountAmount,
                        DiscountPercentage = request.TotalDiscountPercentage,
                        TotalAmount = request.TotalAmount,
                        Remarks = request.Remarks,
                        PaymentTermId = request.PaymentTermId
                    };
                }
                else
                {
                    // Find the latest quotation number for this lead
                    var latest = await _tenantUow.GetRepository<ProjectQuotation>()
                        .Table(true)
                        .Where(x => x.LeadId == lead.Id)
                        .OrderByDescending(x => x.QuotationNumber)
                        .FirstOrDefaultAsync();

                    var quotationNo = latest != null ? latest.QuotationNumber + 1 : 1;

                    // Include LeadId in QuotationCode to ensure global uniqueness while maintaining lead-specific numbering
                    var quotationPrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.Quotation);
                    var quotationCode = $"{quotationPrefix}-L{lead.Id.ToString().Substring(0, 8)}-{quotationNo.ToString("D4")}";

                    quotation = new ProjectQuotation
                    {
                        RevisionNumber = 0,
                        QuotationNumber = quotationNo,
                        QuotationCode = quotationCode,
                        IsConfirmed = false,
                        Status = QuotationStatus.Draft,
                        LeadId = lead.Id,
                        CreatedBy = userId,
                        CreatedAt = DateTime.UtcNow,
                        DiscountAmount = request.TotalDiscountAmount,
                        DiscountPercentage = request.TotalDiscountPercentage,
                        TotalAmount = request.TotalAmount,
                        Remarks = request.Remarks,
                        PaymentTermId = request.PaymentTermId
                    };
                }

                await _tenantUow.GetRepository<ProjectQuotation>().InsertAsync(quotation);
                
                List<ProjectRow> rowsToBeAdded = new List<ProjectRow>();
                
                foreach (var row in request.Rows)
                {
                    var rowEntity = new ProjectRow
                    {
                        Id = row.Id != null ? Guid.Parse(row.Id) : Guid.NewGuid(),
                        ProjectQuotationId = quotation.Id,
                        CategoryId = string.IsNullOrEmpty(row.CategoryId) ? null : Guid.Parse(row.CategoryId),
                        Index = row.Index,
                        ItemId = string.IsNullOrEmpty(row.ItemId) ? null : Guid.Parse(row.ItemId),
                        ItemName = row.ItemName,
                        ParentRowId = string.IsNullOrEmpty(row.ParentRowId) ? null : Guid.Parse(row.ParentRowId),
                        IsSubHeading = row.IsSubHeading,
                        Description = row.Description,
                        Quantity = row.Quantity,
                        Unit = row.Unit,
                        CostPerUnit = row.CostPerUnit,
                        UnitPrice = row.UnitPrice,
                        DiscountAmount = row.DiscountAmount,
                        DiscountPercentage = row.DiscountPercentage,
                        TaxPercentage = row.TaxPercentage,
                        Amount = row.Amount,
                        IsHightlight = row.IsHightlight,
                        ComplimentaryGift = row.ComplimentaryGift
                    };

                    rowsToBeAdded.Add(rowEntity);
                }
                
                await _tenantUow.GetRepository<ProjectRow>().InsertAsync(rowsToBeAdded);
                
                _tenantUow.CommitTransaction();
                var response = new AddQuotationResponseModel
                {
                    QuotationId = quotation.Id,
                };
                serviceResponse.Data = response;

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Quotation '{quotation.QuotationCode}' created successfully.",
                    CreatedBy = userId,
                    ModuleId = quotation.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Quotation
                });

                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> SaveAsTemplateAsync(Guid userId, AddQuotationTemplateModel request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var existingTemplate = await _tenantUow.GetRepository<ProjectQuotationTemplate>()
                    .Table(true)
                    .FirstOrDefaultAsync(x => x.TemplateName == request.TemplateName);

                if (existingTemplate != null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_TEMPLATE_NAME_EXISTS.ToString()));
                    return serviceResponse;
                }

                var templateData = new
                {
                    request.PaymentTermId,
                    request.BankDetailsId,
                    request.TotalDiscountAmount,
                    request.TotalDiscountPercentage,
                    request.TotalAmount,
                    Rows = request.Rows.Select(row => new
                    {
                        row.CategoryId,
                        row.Index,
                        row.ItemId,
                        row.ItemName,
                        row.ParentRowId,
                        row.IsSubHeading,
                        row.Description,
                        row.Quantity,
                        row.Unit,
                        row.CostPerUnit,
                        row.UnitPrice,
                        row.DiscountAmount,
                        row.DiscountPercentage,
                        row.TaxPercentage,
                        row.Amount,
                        row.IsHightlight
                    }).ToList()
                };

                var templateContent = System.Text.Json.JsonSerializer.Serialize(templateData);

                var template = new ProjectQuotationTemplate
                {
                    TemplateName = request.TemplateName,
                    TemplateContent = templateContent,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<ProjectQuotationTemplate>().InsertAsync(template);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Quotation template '{template.TemplateName}' created successfully.",
                    CreatedBy = userId,
                    ModuleId = template.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Quotation
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<QuotationDetailResponse>> GetQuotationByIdAsync(Guid quotationId)
        {
            var serviceResponse = new ServiceResponse<QuotationDetailResponse>();
            try
            {
                var quotation = await _tenantUow.GetRepository<ProjectQuotation>()
                    .Table(true)
                    .Include(q => q.Rows)
                    .FirstOrDefaultAsync(q => q.Id == quotationId);

                if (quotation == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_QUOTATION_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var lead = await _tenantUow.GetRepository<Lead.Domains.Lead>()
                    .Table(true)
                    .Include(x => x.Property)
                    .FirstOrDefaultAsync(l => l.Id == quotation.LeadId);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<QuotationDetailResponse>(quotation);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<QuotationDetailResponse>> GetTemplateByIdAsync(Guid templateId)
        {
            var serviceResponse = new ServiceResponse<QuotationDetailResponse>();
            try
            {
                var template = await _tenantUow.GetRepository<ProjectQuotationTemplate>()
                    .Table(true)
                    .FirstOrDefaultAsync(t => t.Id == templateId);

                if (template == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_TEMPLATE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var templateData = System.Text.Json.JsonSerializer.Deserialize<AddQuotationTemplateModel>(template.TemplateContent);

                if (templateData == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_TEMPLATE_DESERIALIZATION_FAILED.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<QuotationDetailResponse>(templateData);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<TemplateListingResponse>>> GetAllTemplatesAsync()
        {
            var serviceResponse = new ServiceResponse<List<TemplateListingResponse>>();
            try
            {
                var templates = await _tenantUow.GetRepository<ProjectQuotationTemplate>()
                    .Table(true)
                    .Select(t => new TemplateListingResponse
                    {
                        Id = t.Id,
                        TemplateName = t.TemplateName
                    })
                    .ToListAsync();

                serviceResponse.Data = templates;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> SubmitQuotationAsync(Guid userId, Guid quotationId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var quotation = await _tenantUow.GetRepository<ProjectQuotation>()
                    .Table(false)
                    .FirstOrDefaultAsync(q => q.Id == quotationId);

                if (quotation == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_QUOTATION_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                quotation.Status = QuotationStatus.Submitted;

                await _tenantUow.GetRepository<ProjectQuotation>().UpdateAsync(quotation);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Quotation '{quotation.QuotationCode}' submitted successfully.",
                    CreatedBy = userId,
                    ModuleId = quotation.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Quotation
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteTemplateAsync(Guid userId, Guid templateId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                // Fetch the template
                var template = await _tenantUow.GetRepository<ProjectQuotationTemplate>()
                    .Table(true)
                    .FirstOrDefaultAsync(t => t.Id == templateId);

                if (template == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_TEMPLATE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<ProjectQuotationTemplate>().DeleteAsync(template);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Quotation template '{template.TemplateName}' deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = template.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Quotation
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<AddQuotationResponseModel>> EditDraftQuotationAsync(Guid userId, Guid quotationId, AddQuotationRequestModel request)
        {
            var serviceResponse = new ServiceResponse<AddQuotationResponseModel>();
            try
            {
                _tenantUow.BeginTransaction();

                // Fetch the quotation
                var quotation = await _tenantUow.GetRepository<ProjectQuotation>()
                    .Table(false)
                    .Include(q => q.Rows)
                    .FirstOrDefaultAsync(q => q.Id == quotationId);

                if (quotation == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_QUOTATION_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (quotation.Status != QuotationStatus.Draft)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_QUOTATION_NOT_EDITABLE.ToString()));
                    return serviceResponse;
                }

                var validateResult = await new AddQuotationModelValidator().ValidateAsync(request);
                if (validateResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validateResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify PaymentTerm exists
                var paymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(true)
                    .FirstOrDefaultAsync(x => x.Id == request.PaymentTermId);
                if (paymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Update quotation details
                quotation.Remarks = request.Remarks;
                quotation.TotalAmount = request.TotalAmount;
                quotation.DiscountAmount = request.TotalDiscountAmount;
                quotation.DiscountPercentage = request.TotalDiscountPercentage;
                quotation.PaymentTermId = request.PaymentTermId;
                quotation.ModifiedAt = DateTime.UtcNow;

                // Update rows
                var existingRows = quotation.Rows.ToList();
                var rowsToInsert = new List<ProjectRow>();

                foreach (var row in request.Rows)
                {
                    var rowEntity = !string.IsNullOrEmpty(row.Id)
                        ? existingRows.FirstOrDefault(r => r.Id == Guid.Parse(row.Id))
                        : null;

                    if (rowEntity == null)
                    {
                        // Add new row
                        rowEntity = new ProjectRow
                        {
                            Id = row.Id != null ? Guid.Parse(row.Id) : Guid.NewGuid(),
                            ProjectQuotationId = quotation.Id,
                            CategoryId = string.IsNullOrEmpty(row.CategoryId) ? null : Guid.Parse(row.CategoryId),
                            Index = row.Index,
                            ItemId = string.IsNullOrEmpty(row.ItemId) ? null : Guid.Parse(row.ItemId),
                            ItemName = row.ItemName,
                            ParentRowId = string.IsNullOrEmpty(row.ParentRowId) ? null : Guid.Parse(row.ParentRowId),
                            IsSubHeading = row.IsSubHeading,
                            Description = row.Description,
                            Quantity = row.Quantity,
                            Unit = row.Unit,
                            CostPerUnit = row.CostPerUnit,
                            UnitPrice = row.UnitPrice,
                            DiscountAmount = row.DiscountAmount,
                            DiscountPercentage = row.DiscountPercentage,
                            TaxPercentage = row.TaxPercentage,
                            Amount = row.Amount,
                            IsHightlight = row.IsHightlight,
                            ComplimentaryGift = row.ComplimentaryGift
                        };
                        rowsToInsert.Add(rowEntity);
                    }
                    else
                    {
                        // Update existing row
                        rowEntity.CategoryId = string.IsNullOrEmpty(row.CategoryId) ? null : Guid.Parse(row.CategoryId);
                        rowEntity.Index = row.Index;
                        rowEntity.ItemName = row.ItemName;
                        rowEntity.Description = row.Description;
                        rowEntity.Quantity = row.Quantity;
                        rowEntity.Unit = row.Unit;
                        rowEntity.CostPerUnit = row.CostPerUnit;
                        rowEntity.UnitPrice = row.UnitPrice;
                        rowEntity.DiscountAmount = row.DiscountAmount;
                        rowEntity.DiscountPercentage = row.DiscountPercentage;
                        rowEntity.TaxPercentage = row.TaxPercentage;
                        rowEntity.Amount = row.Amount;
                        rowEntity.IsHightlight = row.IsHightlight;
                        rowEntity.ComplimentaryGift = row.ComplimentaryGift;
                    }
                }

                // Remove rows that are no longer in the request
                var rowsToRemove = existingRows.Where(r => !request.Rows.Any(req => !string.IsNullOrEmpty(req.Id) && Guid.Parse(req.Id) == r.Id)).ToList();
                if (rowsToRemove.Any())
                {
                    await _tenantUow.GetRepository<ProjectRow>().DeleteAsync(rowsToRemove);
                }

                // Save changes for rows
                await _tenantUow.GetRepository<ProjectRow>().InsertAsync(rowsToInsert);
                await _tenantUow.GetRepository<ProjectQuotation>().UpdateAsync(quotation);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Draft quotation '{quotation.QuotationCode}' updated successfully.",
                    CreatedBy = userId,
                    ModuleId = quotation.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Quotation
                });

                serviceResponse.Data = new AddQuotationResponseModel { QuotationId = quotationId };
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Project
        public async Task<ServiceResponse<Guid>> ConfirmProjectAsync(Guid userId, Guid quotationId)
        {
            var serviceResponse = new ServiceResponse<Guid>();
            try
            {
                _tenantUow.BeginTransaction();

                var quotation = await _tenantUow.GetRepository<ProjectQuotation>()
                    .Table(false)
                    .FirstOrDefaultAsync(q => q.Id == quotationId);

                if (quotation == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_QUOTATION_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (quotation.Status != QuotationStatus.Submitted)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_QUOTATION_NOT_SUBMITTED.ToString()));
                    return serviceResponse;
                }

                var lead = await _tenantUow.GetRepository<Lead.Domains.Lead>()
                    .Table(true)
                    .Include(x => x.Property)
                    .Include(x => x.Client)
                    .Include(x => x.Handler)
                    .FirstOrDefaultAsync(l => l.Id == quotation.LeadId);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Generate project code and create project
                var latestProject = await _tenantUow.GetRepository<Project.Domains.Project>()
                    .Table(true)
                    .OrderByDescending(p => p.ProjectNumber)
                    .FirstOrDefaultAsync();

                int nextProjectNo = latestProject != null ? latestProject.ProjectNumber + 1 : 1;
                var projectPrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.Project);
                string nextProjectCode = $"{projectPrefix}-{nextProjectNo:D4}";

                var project = new Project.Domains.Project
                {
                    QuotationId = quotation.Id,
                    LeadId = lead.Id,
                    ProjectName = lead.Property.PropertyName,
                    ClientName = lead.Client.Name,
                    CreatedAt = DateTime.UtcNow,
                    Status = ProjectStatus.Ongoing,
                    Amount = quotation.TotalAmount ?? 0,
                    OriginalAmount = quotation.TotalAmount ?? 0,  // Immutable baseline from quotation
                    ProjectCode = nextProjectCode,
                    ProjectNumber = nextProjectNo,
                    StartedAt = DateTime.UtcNow,
                    ProjectProgress = 0,
                    CurrentProgress = "Started",
                    PublicUrl = GeneratePublicUrl(nextProjectCode)
                };

                try
                {
                    await _tenantUow.GetRepository<Project.Domains.Project>().InsertAsync(project);
                }
                catch (Microsoft.EntityFrameworkCore.DbUpdateException ex)
                    when (ex.InnerException?.Message?.Contains("duplicate") == true ||
                          ex.InnerException?.Message?.Contains("unique") == true)
                {
                    _tenantUow.RollbackTransaction();
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_CODE_DUPLICATE.ToString()));
                    return serviceResponse;
                }

                // Transfer Lead handler to Project handlers
                if (lead.HandlerId != Guid.Empty)
                {
                    var projectHandler = new ProjectHandler
                    {
                        ProjectId = project.Id,
                        UserId = lead.HandlerId,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _tenantUow.GetRepository<ProjectHandler>().InsertAsync(projectHandler);
                }

                var leadUser = await _tenantUow.GetRepository<TenantUser>()
                    .Table(true)
                    .Include(u => u.UserRoles)
                        .ThenInclude(ur => ur.Role)
                    .FirstOrDefaultAsync(u => u.Id == lead.HandlerId);

                if (leadUser != null && !leadUser.UserRoles.Any(ur => ur.Role.Name == RoleSystemName.Admin.GetDisplayName())) {
                    var adminUser = await _tenantUow.GetRepository<TenantUser>()
                        .Table(true)
                        .Include(u => u.UserRoles)
                            .ThenInclude(ur => ur.Role)
                        .FirstOrDefaultAsync(u => u.UserRoles.Any(ur => ur.Role.Name == RoleSystemName.Admin.GetDisplayName()));

                    if (adminUser != null)
                    {
                        var projectHandler = new ProjectHandler
                        {
                            ProjectId = project.Id,
                            UserId = adminUser.Id,
                            CreatedAt = DateTime.UtcNow
                        };

                        await _tenantUow.GetRepository<ProjectHandler>().InsertAsync(projectHandler);
                    }
                }

                // Create ProjectPaymentTimeline entries from PaymentTerm stages
                if (quotation.PaymentTermId.HasValue && quotation.PaymentTermId.Value != Guid.Empty)
                {
                    var paymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                        .Table(true)
                        .Include(pt => pt.Stages)
                        .FirstOrDefaultAsync(pt => pt.Id == quotation.PaymentTermId.Value);

                    if (paymentTerm != null && paymentTerm.Stages != null && paymentTerm.Stages.Any())
                    {
                        // Create ProjectPaymentTerm snapshot
                        var projectPaymentTerm = new ProjectPaymentTerm
                        {
                            ProjectId = project.Id,
                            Name = paymentTerm.Name,
                            CreatedAt = DateTime.UtcNow
                        };
                        await _tenantUow.GetRepository<ProjectPaymentTerm>().InsertAsync(projectPaymentTerm);

                        // Create ProjectPaymentTermStage snapshots
                        var projectPaymentTermStages = new List<ProjectPaymentTermStage>();
                        foreach (var stage in paymentTerm.Stages.OrderBy(s => s.StageNumber))
                        {
                            projectPaymentTermStages.Add(new ProjectPaymentTermStage
                            {
                                ProjectPaymentTermId = projectPaymentTerm.Id,
                                StageNumber = stage.StageNumber,
                                Milestone = stage.Milestone,
                                Percentage = stage.Percentage,
                                CreatedAt = DateTime.UtcNow
                            });
                        }

                        if (projectPaymentTermStages.Any())
                        {
                            await _tenantUow.GetRepository<ProjectPaymentTermStage>().InsertAsync(projectPaymentTermStages);
                        }

                        // Create ProjectPaymentTimeline entries linked to ProjectPaymentTermStages
                        var paymentTimelines = new List<ProjectPaymentTimeline>();
                        foreach (var projectStage in projectPaymentTermStages)
                        {
                            var paymentTimeline = new ProjectPaymentTimeline
                            {
                                ProjectId = project.Id,
                                ProjectPaymentTermStageId = projectStage.Id,
                                Description = $"Payment stage: {projectStage.Milestone} ({projectStage.Percentage}%)",
                                DueDate = null, // NULL = stage not reached yet, will be set when stage is reached
                                Status = ProjectPaymentTimelineStatus.NotDue,
                                    Remark = string.Empty,
                                    CreatedAt = DateTime.UtcNow
                                };
                                paymentTimelines.Add(paymentTimeline);
                            }

                        if (paymentTimelines.Any())
                        {
                            await _tenantUow.GetRepository<ProjectPaymentTimeline>().InsertAsync(paymentTimelines);
                        }
                    }
                }

                quotation.Status = QuotationStatus.Approved;
                quotation.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ProjectQuotation>().UpdateAsync(quotation);

                // Update lead status to ProjectClosed
                lead.Status = Lead.Models.LeadStatus.ProjectClosed;
                lead.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Lead.Domains.Lead>().UpdateAsync(lead);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Project '{project.ProjectCode}' created from quotation '{quotation.QuotationCode}' successfully.",
                    CreatedBy = userId,
                    ModuleId = project.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = project.Id;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<ProjectListingResponse>>> GetProjectListingAsync(Guid userId, ProjectListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectListingResponse>>();
            try
            {
                var query = _tenantUow.GetRepository<Domains.Project>().Table(true);

                if (request.VendorId.HasValue)
                {
                    var projectIdsForVendor = _tenantUow.GetRepository<VendorInvoice>()
                        .Table(true)
                        .Where(vi => vi.VendorId == request.VendorId.Value && (vi.Status != InvoiceStatus.Draft && vi.Status != InvoiceStatus.Voided))
                        .Select(vi => vi.ProjectId)
                        .Distinct();

                    query = query.Where(p => projectIdsForVendor.Contains(p.Id));
                }

                if (request.ProjectStatus.HasValue)
                {
                    query = query.Where(x => x.Status == request.ProjectStatus.Value);
                }

                if (request.ProjectCloseStartDate.HasValue)
                {
                    query = query.Where(x => x.CompletedAt >= request.ProjectCloseStartDate.Value);
                }

                if (request.ProjectCloseEndDate.HasValue)
                {
                    query = query.Where(x => x.CompletedAt <= request.ProjectCloseEndDate.Value);
                }

                if (request.ContractStartValue.HasValue)
                {
                    query = query.Where(x => x.Amount >= request.ContractStartValue.Value);
                }

                if (request.ContractEndValue.HasValue)
                {
                    query = query.Where(x => x.Amount <= request.ContractEndValue.Value);
                }

                if (!string.IsNullOrEmpty(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(x => x.ProjectCode.ToLower().Contains(keywords) || x.ProjectName.ToLower().Contains(keywords) || x.ClientName.ToLower().Contains(keywords));
                }

                // Get user's pin and favourite states for all projects
                var projectHandlers = await _tenantUow.GetRepository<ProjectHandler>()
                    .Table(false)
                    .Where(ph => ph.UserId == userId)
                    .Select(ph => new { ph.ProjectId, ph.IsPinned, ph.IsFavourite })
                    .ToListAsync();

                var pinnedStates = projectHandlers.ToDictionary(ph => ph.ProjectId, ph => ph.IsPinned);
                var favouriteStates = projectHandlers.ToDictionary(ph => ph.ProjectId, ph => ph.IsFavourite);
                var pinnedProjectIds = projectHandlers.Where(ph => ph.IsPinned).Select(ph => ph.ProjectId).ToList();

                // Order by user's pin state, then by other criteria
                query = query.SmartOrderBy(p => pinnedProjectIds.Contains(p.Id), true);
                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                var totalCount = await query.CountAsync();
                var projects = await query.Skip(request.Skip).Take(request.Take).ToListAsync();
                
                // Map projects
                var response = _mapper.Map<List<ProjectListingResponse>>(projects);

                // Inject pin/favourite flags post-map using cached dictionaries
                for (int i = 0; i < response.Count; i++)
                {
                    var projectId = projects[i].Id;
                    response[i].IsPinned = pinnedStates.TryGetValue(projectId, out var pinned) && pinned;
                    response[i].IsFavourite = favouriteStates.TryGetValue(projectId, out var fav) && fav;
                    response[i].IsHandler = projectHandlers.Any(ph => ph.ProjectId == projectId);
                }

                // Bulk calculate CanCreateInvoice for all projects
                var projectIds = projects.Select(p => p.Id).ToList();

                // Bulk query: Get all ProjectPaymentTermStages for all projects (using snapshot)
                var allProjectPaymentTermStages = await _tenantUow.GetRepository<ProjectPaymentTermStage>()
                    .Table(true)
                    .Where(s => projectIds.Contains(s.ProjectPaymentTerm.ProjectId))
                    .Include(s => s.ProjectPaymentTerm)
                    .ToListAsync();
                var stagesByProject = allProjectPaymentTermStages
                    .GroupBy(s => s.ProjectPaymentTerm.ProjectId)
                    .ToDictionary(g => g.Key, g => g.OrderBy(s => s.StageNumber).ToList());

                // Bulk query: Get all non-draft/non-voided invoices for all projects
                var allInvoices = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Where(i => projectIds.Contains(i.ProjectId) &&
                               i.Status != InvoiceStatus.Voided &&
                               i.Status != InvoiceStatus.Draft)
                    .ToListAsync();
                var invoicesByProject = allInvoices.GroupBy(i => i.ProjectId)
                    .ToDictionary(g => g.Key, g => g.ToList());

                // Calculate CanCreateInvoice for each project
                for (int i = 0; i < projects.Count; i++)
                {
                    var project = projects[i];
                    var projectResponse = response[i];
                    
                    // Ensure listing progress is calculated from dates (same as detail view)
                    projectResponse.ProjectProgress = CalculateProjectProgress(
                        project.StartedAt,
                        project.EstimatedCompletionDate,
                        project.CompletedAt);

                    // No stages configured for this project (no ProjectPaymentTerm snapshot)
                    if (!stagesByProject.TryGetValue(project.Id, out var stages) || !stages.Any())
                    {
                        projectResponse.CanCreateInvoice = false;
                        continue;
                    }

                    // Get invoices for this project
                    var projectInvoices = invoicesByProject.TryGetValue(project.Id, out var invoices)
                        ? invoices
                        : new List<ClientInvoice>();

                    // Check for incomplete invoices
                    var hasIncompleteInvoices = projectInvoices.Any(inv => inv.OutstandingAmount > 0);
                    if (hasIncompleteInvoices)
                    {
                        projectResponse.CanCreateInvoice = false;
                        continue;
                    }

                    // Check if all stages are fully paid
                    bool allStagesFullyPaid = true;
                    foreach (var stage in stages)
                    {
                        var stageInvoices = projectInvoices.Where(inv => inv.ProjectPaymentTermStageId == stage.Id).ToList();
                        var totalStageAmount = Math.Round(project.Amount * stage.Percentage / 100, 2);
                        var totalPaidAmount = stageInvoices.Sum(inv => inv.AmountReceived);

                        if (totalPaidAmount < totalStageAmount)
                        {
                            allStagesFullyPaid = false;
                            break;
                        }
                    }

                    projectResponse.CanCreateInvoice = !allStagesFullyPaid;
                }

                var pagedResponse = new PagedList<ProjectListingResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;
                
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<ProjectListingResponse>>> GetAllProjectsAsync(Guid userId, GetAllProjectsRequest request)
        {
            var serviceResponse = new ServiceResponse<List<ProjectListingResponse>>();
            try
            {
                var projects = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .OrderByDescending(p => p.CreatedAt)
                    .ToListAsync();

                // Get user's pin and favourite states
                var projectHandlers = await _tenantUow.GetRepository<ProjectHandler>()
                    .Table(true)
                    .Where(ph => ph.UserId == userId)
                    .Select(ph => new { ph.ProjectId, ph.IsPinned, ph.IsFavourite })
                    .ToListAsync();

                var pinnedStates = projectHandlers.ToDictionary(ph => ph.ProjectId, ph => ph.IsPinned);
                var favouriteStates = projectHandlers.ToDictionary(ph => ph.ProjectId, ph => ph.IsFavourite);

                var response = _mapper.Map<List<ProjectListingResponse>>(
                    projects,
                    opts =>
                    {
                        opts.Items["PinnedStates"] = pinnedStates;
                        opts.Items["FavouriteStates"] = favouriteStates;
                    });

                // Calculate CanCreateInvoice and CanCreatePayment if filters are requested
                if (request.CanCreateInvoice.HasValue || request.CanCreatePayment.HasValue)
                {
                    var projectIds = projects.Select(p => p.Id).ToList();

                    // Get all ProjectPaymentTermStages
                    var allProjectPaymentTermStages = await _tenantUow.GetRepository<ProjectPaymentTermStage>()
                        .Table(true)
                        .Where(s => projectIds.Contains(s.ProjectPaymentTerm.ProjectId))
                        .Include(s => s.ProjectPaymentTerm)
                        .ToListAsync();
                    var stagesByProject = allProjectPaymentTermStages
                        .GroupBy(s => s.ProjectPaymentTerm.ProjectId)
                        .ToDictionary(g => g.Key, g => g.OrderBy(s => s.StageNumber).ToList());

                    // Get all non-draft/non-voided invoices
                    var allInvoices = await _tenantUow.GetRepository<ClientInvoice>()
                        .Table(true)
                        .Where(i => projectIds.Contains(i.ProjectId) &&
                                   i.Status != InvoiceStatus.Voided &&
                                   i.Status != InvoiceStatus.Draft)
                        .ToListAsync();
                    var invoicesByProject = allInvoices.GroupBy(i => i.ProjectId)
                        .ToDictionary(g => g.Key, g => g.ToList());

                    for (int i = 0; i < projects.Count; i++)
                    {
                        var project = projects[i];
                        var projectResponse = response[i];

                        // Calculate CanCreateInvoice
                        if (!stagesByProject.TryGetValue(project.Id, out var stages) || !stages.Any())
                        {
                            projectResponse.CanCreateInvoice = false;
                        }
                        else
                        {
                            var projectInvoices = invoicesByProject.TryGetValue(project.Id, out var invoices)
                                ? invoices
                                : new List<ClientInvoice>();

                            var hasIncompleteInvoices = projectInvoices.Any(inv => inv.OutstandingAmount > 0);
                            if (hasIncompleteInvoices)
                            {
                                projectResponse.CanCreateInvoice = false;
                            }
                            else
                            {
                                bool allStagesFullyPaid = true;
                                foreach (var stage in stages)
                                {
                                    var stageInvoices = projectInvoices.Where(inv => inv.ProjectPaymentTermStageId == stage.Id).ToList();
                                    var totalStageAmount = Math.Round(project.Amount * stage.Percentage / 100, 2);
                                    var totalPaidAmount = stageInvoices.Sum(inv => inv.AmountReceived);

                                    if (totalPaidAmount < totalStageAmount)
                                    {
                                        allStagesFullyPaid = false;
                                        break;
                                    }
                                }
                                projectResponse.CanCreateInvoice = !allStagesFullyPaid;
                            }
                        }

                        // Calculate CanCreatePayment - true when there are active invoices not fully paid
                        var activeInvoices = invoicesByProject.TryGetValue(project.Id, out var invs)
                            ? invs
                            : new List<ClientInvoice>();
                        projectResponse.CanCreatePayment = activeInvoices.Any(inv => inv.OutstandingAmount > 0);
                    }

                    // Apply filters
                    if (request.CanCreateInvoice.HasValue)
                    {
                        response = response.Where(r => r.CanCreateInvoice == request.CanCreateInvoice.Value).ToList();
                    }

                    if (request.CanCreatePayment.HasValue)
                    {
                        response = response.Where(r => r.CanCreatePayment == request.CanCreatePayment.Value).ToList();
                    }
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ProjectDetailResponse>> GetProjectByIdAsync(Guid currentUserId, Guid projectId)
        {
            var serviceResponse = new ServiceResponse<ProjectDetailResponse>();
            try
            {
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .Include(p => p.Quotation)
                    .ThenInclude(q => q.Lead)
                    .ThenInclude(l => l.Property)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var lead = project.Quotation?.Lead;
                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get all project attachments using AttachmentService
                var allAttachmentsRequest = new BuildLah.Attachment.Dtos.GetAttachmentListRequest
                {
                    ReferenceId = projectId,
                    Module = Attachment.Models.AttachmentModule.Project
                };
                var allAttachmentsResult = await _attachmentService.GetAttachmentListAsync(allAttachmentsRequest);
                var allAttachments = allAttachmentsResult.Result == Commons.Result.Succeeded && allAttachmentsResult.Data != null
                    ? allAttachmentsResult.Data
                    : new List<BuildLah.Attachment.Dtos.AttachmentResponse>();

                // Get pinned attachments regardless of document type
                var pinnedAttachments = allAttachments
                    .Where(a => a.IsPinned)
                    .Select(a => new ProjectAttachmentSummary
                    {
                        AttachmentId = a.Id,
                        Name = a.DisplayName,
                        Type = a.ContentCategory
                    }).ToList();

                // Get project handlers using the service method
                var handlersResult = await GetProjectHandlersAsync(projectId);
                var handlersResponse = handlersResult.Result == Commons.Result.Succeeded && handlersResult.Data != null
                    ? handlersResult.Data
                    : new List<ProjectHandlerResponse>();

                var response = _mapper.Map<ProjectDetailResponse>(project);
                response.Address = lead.Property.PropertyName;
                response.LeadId = lead.Id;
                response.DesignShortcuts = pinnedAttachments;
                response.Handlers = handlersResponse;
                response.ClientBudget = lead.Budget;
                response.CanCreateInvoice = await CanCreateInvoiceAsync(
                    project.Id,
                    project.Amount);

                var hasHandoverForm = await _tenantUow.GetRepository<HandoverForm>()
                    .Table(true)
                    .AnyAsync(hf => hf.ProjectId == projectId);

                var hasWarrantyForm = await _tenantUow.GetRepository<WarrantyForm>()
                    .Table(true)
                    .AnyAsync(wf => wf.ProjectId == projectId);

                var hasDefectChecklistForm = await _tenantUow.GetRepository<DefectChecklistForm>()
                    .Table(true)
                    .AnyAsync(df => df.ProjectId == projectId);

                response.CanAddHandoverForm = !hasHandoverForm;
                response.CanAddWarrantyForm = !hasWarrantyForm;
                response.CanAddDefectChecklistForm = !hasDefectChecklistForm;
                response.CanAddSiteUpdateForm = true;

                // Calculate ProjectProgress based on current date, start date, and end date
                response.ProjectProgress = CalculateProjectProgress(
                    project.StartedAt,
                    project.EstimatedCompletionDate,
                    project.CompletedAt);

                response.IsHandler = handlersResponse.Any(h => h.UserId == currentUserId);
                response.ConstructionProgress = await GetProjectConstructionProgressSummaryAsync(projectId);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private async Task<List<ProjectConstructionProgressSummary>> GetProjectConstructionProgressSummaryAsync(Guid projectId)
        {
            var warrantyQuery = _tenantUow.GetRepository<WarrantyForm>()
                .Table(true)
                .Where(form => form.ProjectId == projectId);

            var handoverQuery = _tenantUow.GetRepository<HandoverForm>()
                .Table(true)
                .Where(form => form.ProjectId == projectId);

            var siteUpdateQuery = _tenantUow.GetRepository<SiteUpdateForm>()
                .Table(true)
                .Where(form => form.ProjectId == projectId);

            var defectChecklistQuery = _tenantUow.GetRepository<DefectChecklistForm>()
                .Table(true)
                .Where(form => form.ProjectId == projectId);

            var combinedQuery = warrantyQuery.Select(form => new
            {
                CreatedAt = form.CreatedAt,
                CreatedById = form.CreatedBy,
                DocumentAttachmentId = form.DocumentAttachmentId,
                Type = ProjectFormType.WarrantyForm
            })
            .Concat(handoverQuery.Select(form => new
            {
                CreatedAt = form.CreatedAt,
                CreatedById = form.CreatedBy,
                DocumentAttachmentId = form.DocumentAttachmentId,
                Type = ProjectFormType.HandoverForm
            }))
            .Concat(siteUpdateQuery.Select(form => new
            {
                CreatedAt = form.CreatedAt,
                CreatedById = form.CreatedBy,
                DocumentAttachmentId = form.DocumentAttachmentId,
                Type = ProjectFormType.SiteUpdateForm
            }))
            .Concat(defectChecklistQuery.Select(form => new
            {
                CreatedAt = form.CreatedAt,
                CreatedById = form.CreatedBy,
                DocumentAttachmentId = form.DocumentAttachmentId,
                Type = ProjectFormType.DefectChecklistForm
            }));

            var resultItems = await combinedQuery
                .OrderByDescending(item => item.CreatedAt)
                .Take(5)
                .ToListAsync();

            if (!resultItems.Any())
            {
                return new List<ProjectConstructionProgressSummary>();
            }

            var userIds = resultItems.Select(item => item.CreatedById).Distinct().ToList();
            var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                .Table(true)
                .Where(u => userIds.Contains(u.Id))
                .Select(u => new { u.Id, u.FullName })
                .ToListAsync();

            var userDict = users.ToDictionary(u => u.Id, u => u.FullName);

            var attachmentIdList = resultItems
                .Where(item => item.DocumentAttachmentId.HasValue)
                .Select(item => item.DocumentAttachmentId!.Value)
                .Distinct()
                .ToList();

            var attachmentDict = new Dictionary<Guid, BuildLah.Attachment.Dtos.AttachmentResponse>();
            foreach (var attachmentId in attachmentIdList)
            {
                var attachmentResponse = await _attachmentService.GetAttachmentByIdAsync(attachmentId);
                if (attachmentResponse.Result == Result.Succeeded && attachmentResponse.Data != null)
                {
                    attachmentDict[attachmentId] = attachmentResponse.Data;
                }
            }

            return resultItems.Select(item => new ProjectConstructionProgressSummary
            {
                Type = item.Type,
                Date = item.CreatedAt,
                DocumentName = item.DocumentAttachmentId.HasValue && attachmentDict.TryGetValue(item.DocumentAttachmentId.Value, out var attachment)
                    ? attachment.FileName
                    : null,
                DocumentUrl = item.DocumentAttachmentId.HasValue && attachmentDict.TryGetValue(item.DocumentAttachmentId.Value, out var attachmentUrl)
                    ? attachmentUrl.DownloadUrl
                    : null,
                CreatedBy = userDict.TryGetValue(item.CreatedById, out var fullName) ? fullName : string.Empty
            }).ToList();
        }

        public async Task<ServiceResponse<ProjectListingResponse>> ToggleProjectPinAsync(Guid userId, Guid projectId)
        {
            var serviceResponse = new ServiceResponse<ProjectListingResponse>();
            
            if (projectId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            if (userId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(false)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get or verify the user is a handler for this project
                var projectHandler = await _tenantUow.GetRepository<ProjectHandler>()
                    .Table(false)
                    .FirstOrDefaultAsync(ph => ph.ProjectId == projectId && ph.UserId == userId);

                if (projectHandler == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check pin limit if trying to pin (per user)
                if (!projectHandler.IsPinned)
                {
                    var pinnedCount = await _tenantUow.GetRepository<ProjectHandler>()
                        .Table(false)
                        .CountAsync(ph => ph.UserId == userId && ph.IsPinned);
                    
                    if (pinnedCount >= 10)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PIN_LIMIT_EXCEEDED.ToString()));
                        return serviceResponse;
                    }
                }

                // Toggle the pin state
                projectHandler.IsPinned = !projectHandler.IsPinned;
                await _tenantUow.GetRepository<ProjectHandler>().UpdateAsync(projectHandler);

                // Map project to response and set IsPinned from handler
                var projectResponse = _mapper.Map<ProjectListingResponse>(project);
                projectResponse.IsPinned = projectHandler.IsPinned;
                projectResponse.IsFavourite = projectHandler.IsFavourite;
                projectResponse.IsHandler = true;
                serviceResponse.Data = projectResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<ProjectListingResponse>> ToggleProjectFavouriteAsync(Guid userId, Guid projectId)
        {
            var serviceResponse = new ServiceResponse<ProjectListingResponse>();
            
            if (projectId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            if (userId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(false)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get or verify the user is a handler for this project
                var projectHandler = await _tenantUow.GetRepository<ProjectHandler>()
                    .Table(false)
                    .FirstOrDefaultAsync(ph => ph.ProjectId == projectId && ph.UserId == userId);

                if (projectHandler == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check favourite limit if trying to favourite (per user)
                if (!projectHandler.IsFavourite)
                {
                    var favouriteCount = await _tenantUow.GetRepository<ProjectHandler>()
                        .Table(false)
                        .CountAsync(ph => ph.UserId == userId && ph.IsFavourite);
                    
                    if (favouriteCount >= 10)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PIN_LIMIT_EXCEEDED.ToString()));
                        return serviceResponse;
                    }
                }

                // Toggle the favourite state
                projectHandler.IsFavourite = !projectHandler.IsFavourite;
                await _tenantUow.GetRepository<ProjectHandler>().UpdateAsync(projectHandler);

                // Map project to response and set IsFavourite from handler
                var projectResponse = _mapper.Map<ProjectListingResponse>(project);
                projectResponse.IsPinned = projectHandler.IsPinned;
                projectResponse.IsFavourite = projectHandler.IsFavourite;
                projectResponse.IsHandler = true;
                serviceResponse.Data = projectResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<ProjectActivityLogResponse>>> GetProjectActivityLogAsync(ProjectActivityLogRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectActivityLogResponse>>();
            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Collect all related entity IDs for this project
                var moduleIds = new List<string> { request.ProjectId.ToString() };

                // Get quotation ID from project (project has a QuotationId property)
                if (project.QuotationId != Guid.Empty)
                {
                    moduleIds.Add(project.QuotationId.ToString());
                }

                // Get timeline IDs
                var timelineIds = await _tenantUow.GetRepository<ProjectTimeline>()
                    .Table(true)
                    .Where(t => t.ProjectId == request.ProjectId)
                    .Select(t => t.Id.ToString())
                    .ToListAsync();
                moduleIds.AddRange(timelineIds);

                // Get attachment IDs using AttachmentService
                var attachmentListRequest = new BuildLah.Attachment.Dtos.GetAttachmentListRequest
                {
                    ReferenceId = request.ProjectId,
                    Module = Attachment.Models.AttachmentModule.Project
                };
                var attachmentListResult = await _attachmentService.GetAttachmentListAsync(attachmentListRequest);
                if (attachmentListResult.Result == Commons.Result.Succeeded && attachmentListResult.Data != null)
                {
                    var attachmentIds = attachmentListResult.Data.Select(a => a.Id.ToString()).ToList();
                    moduleIds.AddRange(attachmentIds);
                }

                // Query activity logs for all related entities
                var query = _tenantLogService.GetAuditLogQueryable(true)
                    .Where(log => moduleIds.Contains(log.ModuleId) 
                        && log.TenantModuleType == TenantLog.Enums.TenantModuleType.Project);

                // Apply sorting
                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                // Get total count
                var totalCount = await query.CountAsync();

                // Get paginated logs - if Take is 0 and Skip is 0, return all data
                List<TenantLog.Domains.TenantLog> logs;
                if (request.Take == 0 && request.Skip == 0)
                {
                    logs = await query.ToListAsync();
                }
                else
                {
                    logs = await query
                        .Skip(request.Skip)
                        .Take(request.Take)
                        .ToListAsync();
                }

                // Get distinct user IDs
                var userIds = logs.Select(l => l.CreatedBy).Distinct().ToList();

                // Get user information
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => userIds.Contains(u.Id))
                    .ToListAsync();

                // Map to response
                var response = logs.Select(log =>
                {
                    var user = users.FirstOrDefault(u => u.Id == log.CreatedBy);
                    return new ProjectActivityLogResponse
                    {
                        Description = log.Description,
                        Timestamp = log.CreatedAt,
                        UserName = user?.FullName ?? string.Empty
                    };
                }).ToList();

                var pagedResponse = new PagedList<ProjectActivityLogResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;

                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> UpdateProjectHandlersAsync(Guid userId, UpdateProjectHandlersRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                // Validate request
                var validationResult = await new UpdateProjectHandlersRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                // Validate project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate all user IDs are valid (remove empty Guids and validate existence)
                var validUserIds = request.HandlerUserIds?.Where(id => id != Guid.Empty).Distinct().ToList() ?? new List<Guid>();

                if (validUserIds.Any())
                {
                    var validUsers = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .Where(u => validUserIds.Contains(u.Id))
                        .Select(u => u.Id)
                        .ToListAsync();

                    if (validUsers.Count != validUserIds.Count)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                // Get existing handlers
                var existingHandlers = await _tenantUow.GetRepository<ProjectHandler>()
                    .Table(true)
                    .Where(ph => ph.ProjectId == request.ProjectId)
                    .ToListAsync();

                var existingUserIds = existingHandlers.Select(ph => ph.UserId).ToList();

                // Find handlers to remove (exist but not in new list)
                var handlersToRemove = existingHandlers
                    .Where(ph => !validUserIds.Contains(ph.UserId))
                    .ToList();

                // Find handlers to add (in new list but not existing)
                var handlersToAdd = validUserIds
                    .Where(userId => !existingUserIds.Contains(userId))
                    .Select(userId => new ProjectHandler
                    {
                        ProjectId = request.ProjectId,
                        UserId = userId,
                        CreatedAt = DateTime.UtcNow
                    })
                    .ToList();

                // Remove handlers
                if (handlersToRemove.Any())
                {
                    await _tenantUow.GetRepository<ProjectHandler>().DeleteAsync(handlersToRemove);
                }

                // Add new handlers
                if (handlersToAdd.Any())
                {
                    await _tenantUow.GetRepository<ProjectHandler>().InsertAsync(handlersToAdd);
                }

                _tenantUow.CommitTransaction();

                // Create notifications for newly added handlers
                if (handlersToAdd.Any())
                {
                    var newHandlerIds = handlersToAdd.Select(h => h.UserId).ToList();
                    await _notificationService.CreateProjectHandlerAssignmentNotificationsAsync(
                        request.ProjectId,
                        newHandlerIds,
                        project.ProjectName);
                }

                // Log the action
                var addedCount = handlersToAdd.Count;
                var removedCount = handlersToRemove.Count;
                var description = addedCount > 0 || removedCount > 0
                    ? $"Updated project handlers: {addedCount} added, {removedCount} removed."
                    : "Project handlers updated (no changes).";

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = description,
                    CreatedBy = userId,
                    ModuleId = request.ProjectId.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<ProjectHandlerResponse>>> GetProjectHandlersAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<List<ProjectHandlerResponse>>();
            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get all handlers for the project
                var handlers = await _tenantUow.GetRepository<ProjectHandler>()
                    .Table(true)
                    .Where(ph => ph.ProjectId == projectId)
                    .OrderBy(ph => ph.CreatedAt)
                    .ToListAsync();

                // Get user IDs
                var userIds = handlers.Select(ph => ph.UserId).Distinct().ToList();

                // Get user details
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => userIds.Contains(u.Id))
                    .ToListAsync();

                var profileAttachmentIds = users
                    .Where(f => f.ProfileAttachmentId.HasValue)
                    .Select(f => f.ProfileAttachmentId.Value)
                    .Distinct()
                    .ToList();

                var attachments = await _tenantUow.GetRepository<Attachment.Domains.Attachment>()
                    .Table(true)
                    .Where(a => profileAttachmentIds.Contains(a.Id))
                    .ToDictionaryAsync(a => a.Id, a => a);

                var profilePictureDict = new Dictionary<Guid, string>();

                foreach (var user in users)
                {
                    if (user.ProfileAttachmentId.HasValue && !profilePictureDict.ContainsKey(user.Id))
                    {
                        if (attachments.TryGetValue(user.ProfileAttachmentId.Value, out var attachment))
                        {
                            var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                _attachmentSettings.ContainerName,
                                attachment.BlobPath,
                                TimeSpan.FromHours(1),
                                attachment.ContentType,
                                null);

                            if (displayResult == SASResult.Successful)
                            {
                                profilePictureDict[user.Id] = displayUri.ToString();
                            }
                        }
                    }
                }

                // Map to response
                var response = handlers.Select(ph => new ProjectHandlerResponse
                {
                    Id = ph.Id,
                    ProjectId = ph.ProjectId,
                    UserId = ph.UserId,
                    UserName = users.FirstOrDefault(u => u.Id == ph.UserId)?.FullName ?? string.Empty,
                    UserEmail = users.FirstOrDefault(u => u.Id == ph.UserId)?.Email ?? string.Empty,
                    UserProfilePictureUrl = profilePictureDict.ContainsKey(ph.UserId) ? profilePictureDict[ph.UserId] : string.Empty,
                    CreatedAt = ph.CreatedAt
                }).ToList();

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<ProjectTimelineResponse>>> GetProjectTimelineListingAsync(TimelineListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectTimelineResponse>>();
            try
            {
                var validationResult = await new TimelineListingRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                var query = _tenantUow.GetRepository<ProjectTimeline>().Table(true).Where(x => x.ProjectId == request.ProjectId);

                if (request.Status.HasValue)
                {
                    query = query.Where(x => x.Status == request.Status.Value);
                }

                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var totalCount = await query.CountAsync();
                var entities = await query.Skip(request.Skip).Take(request.Take).ToListAsync();
                
                var response = _mapper.Map<List<ProjectTimelineResponse>>(entities);

                var pagedResponse = new PagedList<ProjectTimelineResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportProjectTimelinesAsync(TimelineListingRequest request)
        {
            var serviceResponse = new ServiceResponse<byte[]>();
            try
            {
                var query = _tenantUow.GetRepository<ProjectTimeline>().Table(true).Where(x => x.ProjectId == request.ProjectId);

                if (request.Status.HasValue)
                {
                    query = query.Where(x => x.Status == request.Status.Value);
                }

                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var timelines = await query.ToListAsync();
                var data = ConstructTimelineExcel(_mapper.Map<List<ProjectTimelineResponse>>(timelines));

                serviceResponse.Data = data;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private byte[] ConstructTimelineExcel(List<ProjectTimelineResponse> timelines)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("Category", typeof(string));
            dataTable.Columns.Add("Work Description", typeof(string));
            dataTable.Columns.Add("Start At", typeof(DateTime));
            dataTable.Columns.Add("End At", typeof(DateTime));
            dataTable.Columns.Add("Status", typeof(string));
            dataTable.Columns.Add("Remarks", typeof(string));

            foreach (var t in timelines)
            {
                dataTable.Rows.Add(
                    t.Category.ToString(),
                    t.Description,
                    t.StartAt,
                    t.EndAt,
                    t.Status.ToString(),
                    t.Remarks
                );
            }

            using (var xLWorkbook = new XLWorkbook())
            {
                var ws = xLWorkbook.Worksheets.Add();
                ws.Cell(1, 1).InsertTable(dataTable);
                ws.Columns().AdjustToContents();
                using (var stream = new MemoryStream())
                {
                    xLWorkbook.SaveAs(stream);
                    return stream.ToArray();
                }
            }
        }

        public async Task<ServiceResponse<bool>> AddProjectTimelineAsync(Guid userId, AddProjectTimelineModel request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var project = await _tenantUow.GetRepository<Domains.Project>().Table(false).FirstOrDefaultAsync(p => p.Id == request.ProjectId);
                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var entity = _mapper.Map<ProjectTimeline>(request);

                await _tenantUow.GetRepository<ProjectTimeline>().InsertAsync(entity);

                // Update project dates based on all timeline items
                await UpdateProjectDatesFromTimelineAsync(request.ProjectId);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Project timeline '{entity.Description}' created successfully.",
                    CreatedBy = userId,
                    ModuleId = entity.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.ProjectTimeline
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> EditProjectTimelineAsync(Guid userId, Guid timelineId, AddProjectTimelineModel request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var entity = await _tenantUow.GetRepository<ProjectTimeline>().Table(false).FirstOrDefaultAsync(x => x.Id == timelineId);
                if (entity == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TIMELINE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectId = entity.ProjectId;
                entity.Category = request.Category;
                entity.Description = request.Description;
                entity.StartAt = request.StartAt;
                entity.EndAt = request.EndAt;
                entity.Status = request.Status;
                entity.Remarks = request.Remarks;

                await _tenantUow.GetRepository<ProjectTimeline>().UpdateAsync(entity);

                // Update project dates based on all timeline items
                await UpdateProjectDatesFromTimelineAsync(projectId);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Project timeline '{entity.Description}' updated successfully.",
                    CreatedBy = userId,
                    ModuleId = entity.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.ProjectTimeline
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteProjectTimelineAsync(Guid userId, Guid timelineId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var entity = await _tenantUow.GetRepository<ProjectTimeline>().Table(false).FirstOrDefaultAsync(x => x.Id == timelineId);
                if (entity == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TIMELINE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectId = entity.ProjectId;
                await _tenantUow.GetRepository<ProjectTimeline>().DeleteAsync(entity);

                // Update project dates based on remaining timeline items
                await UpdateProjectDatesFromTimelineAsync(projectId);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Project timeline '{entity.Description}' deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = entity.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.ProjectTimeline
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Project Payment Timeline
        public async Task<ServiceResponse<PagedList<ProjectPaymentTimelineResponse>>> GetProjectPaymentTimelineListingAsync(ProjectPaymentTimelineListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectPaymentTimelineResponse>>();
            try
            {
                var validationResult = await new ProjectPaymentTimelineListingRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                var query = _tenantUow.GetRepository<ProjectPaymentTimeline>().Table(true)
                    .Include(x => x.ProjectPaymentTermStage)
                    .Where(x => x.ProjectId == request.ProjectId);

                if (request.Status.HasValue)
                {
                    query = query.Where(x => x.Status == request.Status.Value);
                }

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                }
                else
                {
                    query = query.OrderBy(e => e.ProjectPaymentTermStage.StageNumber);
                }

                var totalCount = await query.CountAsync();
                var entities = await query.Skip(request.Skip).Take(request.Take).ToListAsync();

                var response = _mapper.Map<List<ProjectPaymentTimelineResponse>>(entities);

                var pagedResponse = new PagedList<ProjectPaymentTimelineResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> EditProjectPaymentTimelineAsync(Guid userId, Guid paymentTimelineId, AddProjectPaymentTimelineModel request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new AddProjectPaymentTimelineModelValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                var entity = await _tenantUow.GetRepository<ProjectPaymentTimeline>().Table(false).FirstOrDefaultAsync(x => x.Id == paymentTimelineId);
                if (entity == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TIMELINE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                entity.ProjectId = request.ProjectId;
                entity.ProjectPaymentTermStageId = request.ProjectPaymentTermStageId;
                entity.Description = request.Description;
                entity.DueDate = request.DueDate;
                entity.Status = request.Status;
                entity.Remark = request.Remark;
                entity.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ProjectPaymentTimeline>().UpdateAsync(entity);
                await UpdatePaymentStageStatusAsync(entity.ProjectPaymentTermStageId);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Project payment timeline updated successfully.",
                    CreatedBy = userId,
                    ModuleId = entity.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }
        #endregion

        #region Project Attachment
    
        
        public async Task<ServiceResponse<ProjectAttachmentDetailResponse>> GetProjectAttachmentByIdAsync(Guid attachmentId)
        {
            var serviceResponse = new ServiceResponse<ProjectAttachmentDetailResponse>();
            try
            {
                // Get attachment using AttachmentService
                var attachmentResponse = await _attachmentService.GetAttachmentByIdAsync(attachmentId);
                
                if (attachmentResponse.Result != Commons.Result.Succeeded || attachmentResponse.Data == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var attachment = attachmentResponse.Data;

                // Verify it's a project attachment
                if (attachment.Module != Attachment.Models.AttachmentModule.Project)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get project name
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == attachment.ReferenceId);

                // Map SubModule to DocumentCategory
                DocumentCategory category = attachment.SubModule switch
                {
                    Attachment.Models.AttachmentSubModule.ProjectDrawing => DocumentCategory.Drawings,
                    Attachment.Models.AttachmentSubModule.ProjectMaterialsAndFinishes => DocumentCategory.MaterialsAndFinishes,
                    Attachment.Models.AttachmentSubModule.ProjectFittingsAndLoseFurniture => DocumentCategory.FittingsAndLooseFurnitures,
                    _ => DocumentCategory.ConstructionProgress
                };

                // Map ContentCategory to DocumentType
                DocumentType documentType = attachment.ContentCategory == Attachment.Models.ContentCategoryType.Photos.ToString() 
                    ? DocumentType.Images 
                    : DocumentType.Document;

                var response = new ProjectAttachmentDetailResponse
                {
                    FileName = attachment.FileName,
                    ProjectName = project?.ProjectName ?? string.Empty,
                    DocumentType = documentType,
                    DocumentCategory = category,
                    UploadedBy = string.Empty, // Ignored as per requirements
                    DateUploaded = attachment.CreatedAt,
                    Url = attachment.DisplayUrl ?? string.Empty
                };

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<ProjectAttachmentListingResponse>>> GetProjectAttachmentListingAsync(ProjectAttachmentListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectAttachmentListingResponse>>();
            try
            {
                // Map DocumentCategory to SubModule filter
                Attachment.Models.AttachmentSubModule? subModule = null;
                if (request.Category.HasValue)
                {
                    subModule = request.Category.Value switch
                    {
                        DocumentCategory.Drawings => Attachment.Models.AttachmentSubModule.ProjectDrawing,
                        DocumentCategory.MaterialsAndFinishes => Attachment.Models.AttachmentSubModule.ProjectMaterialsAndFinishes,
                        DocumentCategory.FittingsAndLooseFurnitures => Attachment.Models.AttachmentSubModule.ProjectFittingsAndLoseFurniture,
                        DocumentCategory.ConstructionProgress => Attachment.Models.AttachmentSubModule.ProjectDocument,
                        _ => null
                    };
                }

                // Get attachments using AttachmentService
                var attachmentsRequest = new BuildLah.Attachment.Dtos.GetAttachmentListRequest
                {
                    ReferenceId = request.ProjectId,
                    Module = Attachment.Models.AttachmentModule.Project,
                    SubModule = subModule
                };

                var attachmentsResult = await _attachmentService.GetAttachmentListAsync(attachmentsRequest);
                
                if (attachmentsResult.Result != Commons.Result.Succeeded || attachmentsResult.Data == null)
                {
                    var emptyResponse = new PagedList<ProjectAttachmentListingResponse>(
                        new List<ProjectAttachmentListingResponse>(), 0, request.Skip, request.Take);
                    serviceResponse.Data = emptyResponse;
                    return serviceResponse;
                }

                var allAttachments = attachmentsResult.Data;

                // Apply date filters
                if (request.UploadedFrom.HasValue)
                {
                    allAttachments = allAttachments.Where(a => a.CreatedAt >= request.UploadedFrom.Value).ToList();
                }

                if (request.UploadedTo.HasValue)
                {
                    allAttachments = allAttachments.Where(a => a.CreatedAt <= request.UploadedTo.Value).ToList();
                }

                // Apply keyword filter
                if (!string.IsNullOrEmpty(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    allAttachments = allAttachments.Where(a => 
                        (a.FileName != null && a.FileName.ToLower().Contains(keywords))).ToList();
                }

                // Apply sorting (Note: AttachmentService returns sorted by IsPinned and CreatedAt, 
                // but we need to respect request.OrderBy if provided)
                // For now, we'll use the order from AttachmentService since it doesn't support custom sorting
                var totalCount = allAttachments.Count;
                var pagedAttachments = allAttachments.Skip(request.Skip).Take(request.Take).ToList();

                // Get project name
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                var response = pagedAttachments.Select(a =>
                {
                    // Map SubModule to DocumentCategory
                    DocumentCategory category = a.SubModule switch
                    {
                        Attachment.Models.AttachmentSubModule.ProjectDrawing => DocumentCategory.Drawings,
                        Attachment.Models.AttachmentSubModule.ProjectMaterialsAndFinishes => DocumentCategory.MaterialsAndFinishes,
                        Attachment.Models.AttachmentSubModule.ProjectFittingsAndLoseFurniture => DocumentCategory.FittingsAndLooseFurnitures,
                        _ => DocumentCategory.ConstructionProgress
                    };

                    // Map ContentCategory to DocumentType
                    DocumentType documentType = a.ContentCategory == Attachment.Models.ContentCategoryType.Photos.ToString() 
                        ? DocumentType.Images 
                        : DocumentType.Document;

                    return new ProjectAttachmentListingResponse
                    {
                        Id = a.Id,
                        FileName = a.FileName,
                        ProjectName = project?.ProjectName ?? string.Empty,
                        DocumentType = documentType,
                        DocumentCategory = category,
                        UploadedBy = string.Empty, // Ignored as per requirements
                        DateUploaded = a.CreatedAt,
                        Url = a.DisplayUrl ?? string.Empty
                    };
                }).ToList();

                var pagedResponse = new PagedList<ProjectAttachmentListingResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> BulkDownloadAttachmentsAsync(BulkDownloadAttachmentsRequest request)
        {
            var serviceResponse = new ServiceResponse<byte[]>();
            try
            {
                if (request.AttachmentIds == null || !request.AttachmentIds.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Verify all attachments belong to projects using AttachmentService
                var validAttachments = new List<Guid>();
                foreach (var attachmentId in request.AttachmentIds)
                {
                    var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(attachmentId);
                    if (attachmentResult.Result == Commons.Result.Succeeded 
                        && attachmentResult.Data != null 
                        && attachmentResult.Data.Module == Attachment.Models.AttachmentModule.Project)
                    {
                        validAttachments.Add(attachmentId);
                    }
                }

                if (!validAttachments.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }
                
                // TODO: Implement bulk download when AttachmentService supports it
                serviceResponse.AddError(_errorMessage.BadRequest("Bulk download not yet implemented. Please download attachments individually."));
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
            }
            
            return serviceResponse;
        }

        public async Task<ServiceResponse<List<ProjectAttachmentDetailResponse>>> UploadProjectAttachmentsAsync(Guid userId, string tenantId, UploadProjectAttachmentRequest request, string userFullName)
        {
            var serviceResponse = new ServiceResponse<List<ProjectAttachmentDetailResponse>>();
            try
            {
                if (request.Files == null || !request.Files.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_FILE_REQ.ToString()));
                    return serviceResponse;
                }

                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Map to attachment submodule based on category
                Attachment.Models.AttachmentSubModule? subModule = request.Category switch
                {
                    DocumentCategory.Drawings => Attachment.Models.AttachmentSubModule.ProjectDrawing,
                    DocumentCategory.MaterialsAndFinishes => Attachment.Models.AttachmentSubModule.ProjectMaterialsAndFinishes,
                    DocumentCategory.FittingsAndLooseFurnitures => Attachment.Models.AttachmentSubModule.ProjectFittingsAndLoseFurniture,
                    _ => Attachment.Models.AttachmentSubModule.ProjectDocument
                };

                // Map DocumentType to ContentCategory
                string contentCategory = request.Type == DocumentType.Images 
                    ? Attachment.Models.ContentCategoryType.Photos.ToString() 
                    : Attachment.Models.ContentCategoryType.Documents.ToString();

                // Upload files using AttachmentService - upload individually
                var attachmentResponses = new List<BuildLah.Attachment.Dtos.AttachmentResponse>();
                foreach (var file in request.Files)
                {
                    var createRequest = new BuildLah.Attachment.Dtos.CreateAttachmentRequest
                    {
                        File = file,
                        ReferenceId = request.ProjectId,
                        Module = Attachment.Models.AttachmentModule.Project,
                        SubModule = subModule,
                        ContentCategory = contentCategory
                    };
                    var uploadResult = await _attachmentService.CreateAttachmentAsync(createRequest, tenantId, userId.ToString(), userFullName);
                    if (uploadResult.Result == Commons.Result.Succeeded && uploadResult.Data != null)
                    {
                        attachmentResponses.Add(uploadResult.Data);
                    }
                }

                if (!attachmentResponses.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest("All file uploads failed."));
                    return serviceResponse;
                }

                var responses = new List<ProjectAttachmentDetailResponse>();

                // Create responses from attachment results
                foreach (var attachmentResponse in attachmentResponses)
                {
                    responses.Add(new ProjectAttachmentDetailResponse
                    {
                        FileName = attachmentResponse.FileName,
                        ProjectName = project.ProjectName,
                        DocumentType = request.Type,
                        DocumentCategory = request.Category,
                        UploadedBy = string.Empty, // Ignored as per requirements
                        DateUploaded = attachmentResponse.CreatedAt,
                        Url = attachmentResponse.DisplayUrl ?? string.Empty
                    });

                    // Log each attachment
                    await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                    {
                        TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                        TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                        Description = $"Project attachment uploaded successfully.",
                        CreatedBy = userId,
                        ModuleId = attachmentResponse.Id.ToString(),
                        SubModule = TenantLog.Enums.TenantSubModule.ProjectAttachment
                    });
                }

                // Create notification for site photo uploads
                if (request.Type == DocumentType.Images && attachmentResponses.Any())
                {
                    var uploader = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .FirstOrDefaultAsync(u => u.Id == userId);

                    if (uploader != null)
                    {
                        var projectHandlerIds = await GetProjectHandlerIdsAsync(request.ProjectId);

                        await _notificationService.CreateSitePhotoUploadNotificationAsync(
                            request.ProjectId,
                            attachmentResponses.Count,
                            projectHandlerIds,
                            userId,
                            uploader.FullName,
                            project.ProjectName);
                    }
                }

                serviceResponse.Data = responses;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteProjectAttachmentAsync(Guid userId, Guid attachmentId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                // Verify attachment exists and belongs to a project using AttachmentService
                var attachmentResult = await _attachmentService.GetAttachmentByIdAsync(attachmentId);
                
                if (attachmentResult.Result != Commons.Result.Succeeded 
                    || attachmentResult.Data == null 
                    || attachmentResult.Data.Module != Attachment.Models.AttachmentModule.Project)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Delete the attachment using AttachmentService (handles blob deletion too)
                var deleteResult = await _attachmentService.DeleteAttachmentAsync(attachmentId);

                if (deleteResult.Result != Commons.Result.Succeeded)
                {
                    return deleteResult;
                }

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Project attachment deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = attachmentId.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.ProjectAttachment
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Variance Order Helper Methods

        private decimal CalculateRowAmount(VarianceOrderRowRequest row)
        {
            // Sub-headings have no amount
            if (row.IsSubHeading)
                return 0m;

            // Base calculation
            decimal baseAmount = (row.Quantity ?? 0) * (row.UnitPrice ?? 0m);

            // Apply discount
            decimal discountAmount = 0m;
            if (row.DiscountAmount.HasValue)
            {
                discountAmount = row.DiscountAmount.Value;
            }
            else if (row.DiscountPercentage.HasValue)
            {
                discountAmount = baseAmount * (row.DiscountPercentage.Value / 100m);
            }

            // Subtract discount
            decimal afterDiscount = baseAmount - discountAmount;

            // Apply tax on discounted amount
            decimal taxAmount = 0m;
            if (row.TaxPercentage.HasValue)
            {
                taxAmount = afterDiscount * (row.TaxPercentage.Value / 100m);
            }

            // Final amount
            decimal finalAmount = afterDiscount + taxAmount;

            // Negate if omission
            if (row.IsOmission)
            {
                finalAmount = -Math.Abs(finalAmount);
            }

            return Math.Round(finalAmount, 2);
        }

        private (bool isValid, decimal calculatedAmount, string error) ValidateAndRecalculateRowAmount(
            VarianceOrderRowRequest row)
        {
            // Calculate server-side amount
            decimal serverAmount = CalculateRowAmount(row);

            // Hybrid validation: Accept if within tolerance
            const decimal tolerance = 0.01m;
            decimal clientAmount = row.Amount ?? 0m;
            decimal difference = Math.Abs(serverAmount - clientAmount);

            if (difference <= tolerance)
            {
                // Accept client amount (within tolerance)
                return (true, clientAmount, null);
            }
            else
            {
                // Use server-calculated amount
                return (true, serverAmount, null);
            }
        }

        private async Task<decimal> GetTotalPaymentsReceivedAsync(Guid projectId)
        {
            var totalPayments = await _tenantUow.GetRepository<ClientPayment>()
                .Table(true)
                .Where(p => p.ClientInvoice.ProjectId == projectId && !p.IsDeleted)
                .SumAsync(p => p.AmountReceived);

            return totalPayments;
        }

        private async Task<(bool isValid, string error)> ValidateProjectAmountSufficientAsync(
            Guid projectId,
            decimal currentProjectAmount,
            decimal varianceTotalAmount)
        {
            decimal newProjectAmount = currentProjectAmount + varianceTotalAmount;
            decimal totalPaid = await GetTotalPaymentsReceivedAsync(projectId);

            if (newProjectAmount < totalPaid)
            {
                return (false, ErrorCode.ERR_VARIANCE_PROJECT_AMOUNT_INSUFFICIENT.ToString());
            }

            // Also check that project amount doesn't go negative
            if (newProjectAmount < 0)
            {
                return (false, ErrorCode.ERR_VARIANCE_PROJECT_AMOUNT_NEGATIVE.ToString());
            }

            return (true, null);
        }

        private async Task CreatePaymentStageAdjustmentsAsync(
            Guid projectId,
            Guid varianceId,
            decimal newProjectAmount)
        {
            // STEP 1: Get project with original amount
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null)
                return;

            // KEY: Use OriginalAmount for base calculations (IMMUTABLE)
            decimal originalProjectAmount = project.OriginalAmount;

            // STEP 2: Get payment term stages
            var paymentTerm = await _tenantUow.GetRepository<ProjectPaymentTerm>()
                .Table(false)
                .Include(pt => pt.Stages)
                .FirstOrDefaultAsync(pt => pt.ProjectId == projectId);

            if (paymentTerm == null || !paymentTerm.Stages.Any())
                return;

            var stages = paymentTerm.Stages.OrderBy(s => s.StageNumber).ToList();

            // STEP 3: Calculate current state for each stage
            var stageInfo = new List<(
                ProjectPaymentTermStage Stage,
                decimal FixedBaseAmount,
                decimal ExistingAdjustments,
                decimal AmountPaid,
                bool IsLocked
            )>();

            decimal totalLockedAmount = 0m;
            decimal totalUnlockedPercentage = 0m;

            foreach (var stage in stages)
            {
                // Calculate base from IMMUTABLE OriginalAmount
                decimal fixedBaseAmount = Math.Round(
                    originalProjectAmount * stage.Percentage / 100, 2);

                // Sum all existing adjustments for this stage
                decimal existingAdjustments = await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>()
                    .Table(true)
                    .Where(a => a.ProjectPaymentTermStageId == stage.Id && !a.IsDeleted)
                    .SumAsync(a => a.AdjustmentAmount);

                // Calculate how much has been paid
                decimal amountPaid = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Where(ci => ci.ProjectPaymentTermStageId == stage.Id && !ci.IsDeleted)
                    .SelectMany(ci => ci.Payments.Where(cp => !cp.IsDeleted))
                    .SumAsync(cp => cp.AmountReceived);

                // Current effective amount = fixed base + all adjustments
                decimal currentAmount = fixedBaseAmount + existingAdjustments;

                // Stage is locked if:
                // 1. Status is Paid (single source of truth), OR
                // 2. Client payment >= stage amount (prevent redistribution to fully/over-paid stages)
                bool isLocked = stage.Status == PaymentStageStatus.Paid || amountPaid >= currentAmount;

                stageInfo.Add((stage, fixedBaseAmount, existingAdjustments, amountPaid, isLocked));

                if (isLocked)
                {
                    totalLockedAmount += amountPaid;
                }
                else
                {
                    totalUnlockedPercentage += stage.Percentage;
                }
            }

            // STEP 4: Calculate remaining amount (using CURRENT project amount)
            decimal remainingAmount = newProjectAmount - totalLockedAmount;

            // STEP 5: Pro-rata distribution across unlocked stages
            if (totalUnlockedPercentage > 0)
            {
                // First pass: Calculate target amounts and adjustments
                var adjustmentCalculations = new List<(
                    Guid StageId,
                    decimal FixedBaseAmount,
                    decimal ExistingAdjustments,
                    decimal TargetAmount,
                    decimal Adjustment
                )>();

                foreach (var (stage, fixedBaseAmount, existingAdjustments, amountPaid, isLocked) in stageInfo)
                {
                    if (!isLocked)
                    {
                        // Calculate target amount for this stage (pro-rata share)
                        decimal targetAmount = Math.Round(
                            remainingAmount * (stage.Percentage / totalUnlockedPercentage),
                            2
                        );

                        // Current effective amount
                        decimal currentAmount = fixedBaseAmount + existingAdjustments;

                        // Incremental adjustment needed
                        decimal adjustment = targetAmount - currentAmount;

                        adjustmentCalculations.Add((
                            stage.Id,
                            fixedBaseAmount,
                            existingAdjustments,
                            targetAmount,
                            adjustment
                        ));
                    }
                }

                // Apply rounding correction to ensure totals match exactly
                // Calculate what the total would be with current adjustments
                decimal calculatedTotal = totalLockedAmount;
                foreach (var calc in adjustmentCalculations)
                {
                    calculatedTotal += (calc.FixedBaseAmount + calc.ExistingAdjustments + calc.Adjustment);
                }

                // Calculate shortfall due to rounding
                decimal shortfall = newProjectAmount - calculatedTotal;

                // If shortfall exists (typically a few pennies), add to largest unlocked stage
                if (Math.Abs(shortfall) > 0.001m && adjustmentCalculations.Any())
                {
                    // Find index of largest target amount
                    var largestIndex = adjustmentCalculations
                        .Select((calc, index) => (calc, index))
                        .OrderByDescending(x => Math.Abs(x.calc.TargetAmount))
                        .First().index;

                    // Adjust the largest stage to absorb rounding error
                    var largest = adjustmentCalculations[largestIndex];
                    adjustmentCalculations[largestIndex] = (
                        largest.StageId,
                        largest.FixedBaseAmount,
                        largest.ExistingAdjustments,
                        largest.TargetAmount + shortfall,  // Add shortfall to target
                        largest.Adjustment + shortfall      // Add shortfall to adjustment
                    );
                }

                // STEP 6: Create adjustment records with corrected values
                foreach (var calc in adjustmentCalculations)
                {
                    // Only create adjustment if meaningful (> $0.01)
                    if (Math.Abs(calc.Adjustment) > 0.01m)
                    {
                        var adjustment = new ProjectPaymentStageAdjustment
                        {
                            ProjectId = projectId,
                            ProjectPaymentTermStageId = calc.StageId,
                            ProjectVarianceId = varianceId,
                            AdjustmentAmount = calc.Adjustment,
                            CreatedAt = DateTime.UtcNow
                        };

                        await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>()
                            .InsertAsync(adjustment);
                    }
                }
            }
        }

        private async Task<decimal> GetEffectiveStageAmountAsync(
            Guid projectId,
            Guid stageId,
            decimal stagePercentage)
        {
            // Get project to access OriginalAmount
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null)
                return 0m;

            // Calculate base from IMMUTABLE OriginalAmount
            decimal fixedBaseAmount = Math.Round(
                project.OriginalAmount * stagePercentage / 100, 2);

            // Sum all adjustments for this stage
            decimal totalAdjustments = await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>()
                .Table(true)
                .Where(a => a.ProjectPaymentTermStageId == stageId && !a.IsDeleted)
                .SumAsync(a => a.AdjustmentAmount);

            return fixedBaseAmount + totalAdjustments;
        }

        private async Task DeleteAdjustmentsForVarianceAsync(Guid varianceId)
        {
            var adjustments = await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>()
                .Table(false)
                .Where(a => a.ProjectVarianceId == varianceId && !a.IsDeleted)
                .ToListAsync();

            foreach (var adjustment in adjustments)
            {
                await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>().DeleteAsync(adjustment);
            }
        }

        #endregion

        #region Variance Order Methods

        public async Task<ServiceResponse<VarianceOrderResponse>> CreateVarianceOrderAsync(CreateVarianceOrderRequest request, Guid currentUserId)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            // Validate request
            var validationResult = await new CreateVarianceOrderRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            // Verify project exists
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == request.ProjectId && !p.IsDeleted);

            if (project == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Project not found"));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();

            try
            {
                // Validate and recalculate row amounts (server-side calculation)
                foreach (var rowRequest in request.Rows)
                {
                    var (isValid, calculatedAmount, error) = ValidateAndRecalculateRowAmount(rowRequest);
                    if (!isValid)
                    {
                        _tenantUow.RollbackTransaction();
                        serviceResponse.AddError(_errorMessage.BadRequest(error));
                        return serviceResponse;
                    }
                    rowRequest.Amount = calculatedAmount; // Use server-calculated amount
                }

                // Generate variance number
                var varianceNo = await GenerateVarianceNumberAsync(request.ProjectId);
                var variancePrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.VarianceOrder);
                var varianceCode = $"{variancePrefix}-{project.ProjectCode}-{varianceNo:000}";

                // Calculate total amount from recalculated rows
                var totalAmount = request.Rows.Sum(r => r.Amount ?? 0);

                // Create variance order
                var variance = new ProjectVariance
                {
                    ProjectId = request.ProjectId,
                    VarianceNumber = varianceNo,
                    VarianceCode = varianceCode,
                    Description = request.Description,
                    Remarks = request.Remarks,
                    DiscountPercentage = request.DiscountPercentage,
                    DiscountAmount = request.DiscountAmount,
                    ShowDiscountColumn = request.ShowDiscountColumn,
                    ShowTaxColumn = request.ShowTaxColumn,
                    TotalAmount = totalAmount,
                    Status = VarianceStatus.Draft,
                    CreatedBy = currentUserId,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<ProjectVariance>().InsertAsync(variance);

                // Create rows
                foreach (var rowRequest in request.Rows)
                {
                    var row = new ProjectRow
                    {
                        ProjectVarianceId = variance.Id,
                        CategoryId = rowRequest.CategoryId,
                        Index = rowRequest.Index,
                        ParentRowId = rowRequest.ParentRowId,
                        IsSubHeading = rowRequest.IsSubHeading,
                        Description = rowRequest.Description,
                        Quantity = rowRequest.Quantity,
                        Unit = rowRequest.Unit,
                        CostPerUnit = rowRequest.CostPerUnit,
                        UnitPrice = rowRequest.UnitPrice,
                        DiscountAmount = rowRequest.DiscountAmount,
                        DiscountPercentage = rowRequest.DiscountPercentage,
                        ItemId = rowRequest.ItemId,
                        ItemName = rowRequest.ItemName,
                        TaxPercentage = rowRequest.TaxPercentage,
                        Amount = rowRequest.Amount,
                        Remarks = rowRequest.Remarks,
                        IsHightlight = rowRequest.IsHighlight,
                        IsOmission = rowRequest.IsOmission
                    };

                    await _tenantUow.GetRepository<ProjectRow>().InsertAsync(row);
                }

                _tenantUow.CommitTransaction();

                // Fetch with related data for response
                var createdVariance = await GetVarianceWithDetailsAsync(variance.Id);
                var response = MapToVarianceResponse(createdVariance, project);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<VarianceOrderResponse>> GetVarianceOrderByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(true)
                .Include(v => v.Rows)
                .Include(v => v.Project)
                    .ThenInclude(p => p.Lead)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            var response = MapToVarianceResponse(variance, variance.Project);

            // Add CreatedByName
            var createdByUser = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                .Table(true)
                .FirstOrDefaultAsync(u => u.Id == variance.CreatedBy);

            if (createdByUser != null)
            {
                response.CreatedByName = createdByUser.FullName;
            }

            serviceResponse.Data = response;
            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<VarianceOrderListingResponse>>> GetAllVarianceOrdersAsync(Guid projectId, GetVarianceOrdersRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<VarianceOrderListingResponse>>();

            try
            {
                var query = _tenantUow.GetRepository<ProjectVariance>()
                    .Table(true)
                    .Include(v => v.Project)
                        .ThenInclude(p => p.Lead)
                    .Include(v => v.Project)
                        .ThenInclude(p => p.ProjectHandlers)
                            .ThenInclude(ph => ph.User)
                    .Include(v => v.Rows)
                    .Where(v => !v.IsDeleted);

                // Apply filters
                query = query.Where(v => v.ProjectId == projectId);

                if (request.Status.HasValue)
                {
                    query = query.Where(v => v.Status == request.Status.Value);
                }

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderBy(v => v.VarianceNumber);
                }

                // Get total count
                var totalCount = await query.CountAsync();

                // Apply pagination
                var variances = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                // Map to response
                var responses = variances.Select(v => new VarianceOrderListingResponse
                {
                    Id = v.Id,
                    VarianceCode = v.VarianceCode,
                    ItemsSummary = v.Description,
                    ClientName = v.Project.ClientName,
                    PersonInCharge = v.Project?.ProjectHandlers?.FirstOrDefault()?.User?.FullName ?? null,
                    CreatedBy = v.CreatedBy,
                    TotalAmount = v.TotalAmount,
                    CreatedAt = v.CreatedAt,
                    ModifiedAt = v.ModifiedAt,
                    Status = v.Status
                }).ToList();

                // Fetch user information for CreatedByName
                var userIds = variances.Select(v => v.CreatedBy).Distinct().ToList();
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => userIds.Contains(u.Id))
                    .Select(u => new { u.Id, u.FullName })
                    .ToListAsync();

                var userDict = users.ToDictionary(u => u.Id, u => u.FullName);

                // Populate CreatedByName for each variance order
                foreach (var item in responses)
                {
                    if (userDict.TryGetValue(item.CreatedBy, out var fullName))
                    {
                        item.CreatedByName = fullName;
                    }
                }

                serviceResponse.Data = new PagedList<VarianceOrderListingResponse>(responses, totalCount, request.Skip, request.Take);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<VarianceOrderResponse>> UpdateVarianceOrderAsync(Guid id, UpdateVarianceOrderRequest request)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            // Validate request
            var validationResult = await new UpdateVarianceOrderRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(false)
                .Include(v => v.Rows)
                .Include(v => v.Project)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            // Can only update draft or rejected variance orders
            if (variance.Status != VarianceStatus.Draft && variance.Status != VarianceStatus.Rejected)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_VARIANCE_NOT_DRAFT_OR_REJECTED.ToString()));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();

            try
            {
                // Update variance details
                variance.Description = request.Description;
                variance.Remarks = request.Remarks;
                variance.DiscountPercentage = request.DiscountPercentage;
                variance.DiscountAmount = request.DiscountAmount;
                variance.ShowDiscountColumn = request.ShowDiscountColumn;
                variance.ShowTaxColumn = request.ShowTaxColumn;
                variance.ModifiedAt = DateTime.UtcNow;

                // Delete existing rows
                foreach (var existingRow in variance.Rows.ToList())
                {
                    await _tenantUow.GetRepository<ProjectRow>().DeleteAsync(existingRow);
                }

                // Validate and recalculate row amounts (server-side calculation)
                foreach (var rowRequest in request.Rows)
                {
                    var (isValid, calculatedAmount, error) = ValidateAndRecalculateRowAmount(rowRequest);
                    if (!isValid)
                    {
                        _tenantUow.RollbackTransaction();
                        serviceResponse.AddError(_errorMessage.BadRequest(error));
                        return serviceResponse;
                    }
                    rowRequest.Amount = calculatedAmount; // Use server-calculated amount
                }

                // Calculate total from recalculated rows
                var totalAmount = request.Rows.Sum(r => r.Amount ?? 0);
                variance.TotalAmount = totalAmount;

                // Create new rows
                foreach (var rowRequest in request.Rows)
                {
                    var row = new ProjectRow
                    {
                        ProjectVarianceId = variance.Id,
                        CategoryId = rowRequest.CategoryId,
                        Index = rowRequest.Index,
                        ParentRowId = rowRequest.ParentRowId,
                        IsSubHeading = rowRequest.IsSubHeading,
                        Description = rowRequest.Description,
                        Quantity = rowRequest.Quantity,
                        Unit = rowRequest.Unit,
                        CostPerUnit = rowRequest.CostPerUnit,
                        UnitPrice = rowRequest.UnitPrice,
                        DiscountAmount = rowRequest.DiscountAmount,
                        DiscountPercentage = rowRequest.DiscountPercentage,
                        ItemId = rowRequest.ItemId,
                        ItemName = rowRequest.ItemName,
                        TaxPercentage = rowRequest.TaxPercentage,
                        Amount = rowRequest.Amount,
                        Remarks = rowRequest.Remarks,
                        IsHightlight = rowRequest.IsHighlight,
                        IsOmission = rowRequest.IsOmission
                    };

                    await _tenantUow.GetRepository<ProjectRow>().InsertAsync(row);
                }

                await _tenantUow.GetRepository<ProjectVariance>().UpdateAsync(variance);

                _tenantUow.CommitTransaction();

                // Fetch updated variance with details
                var updatedVariance = await GetVarianceWithDetailsAsync(variance.Id);
                var response = MapToVarianceResponse(updatedVariance, updatedVariance.Project);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteVarianceOrderAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(false)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            // Can only delete Draft, Rejected, or Submitted variance orders
            // Approved variances must be voided instead
            if (variance.Status == VarianceStatus.Approved || variance.Status == VarianceStatus.Voided)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_VARIANCE_CANNOT_DELETE_APPROVED.ToString()));
                return serviceResponse;
            }

            try
            {
                await _tenantUow.GetRepository<ProjectVariance>().DeleteAsync(variance);
                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<VarianceOrderResponse>> SubmitVarianceOrderAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(false)
                .Include(v => v.Project)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            if (variance.Status != VarianceStatus.Draft && variance.Status != VarianceStatus.Rejected)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_VARIANCE_NOT_DRAFT_OR_REJECTED.ToString()));
                return serviceResponse;
            }

            // Check if new project amount would be sufficient
            var (isValid, error) = await ValidateProjectAmountSufficientAsync(
                variance.ProjectId,
                variance.Project.Amount,
                variance.TotalAmount);

            if (!isValid)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(error));
                return serviceResponse;
            }

            try
            {
                variance.Status = VarianceStatus.Submitted;
                variance.SubmittedDate = DateTime.UtcNow;
                variance.ModifiedAt = DateTime.UtcNow;

                // Clear rejection data if resubmitting
                if (variance.RejectedDate.HasValue)
                {
                    variance.RejectedDate = null;
                    variance.RejectionReason = null;
                }

                await _tenantUow.GetRepository<ProjectVariance>().UpdateAsync(variance);

                var updatedVariance = await GetVarianceWithDetailsAsync(variance.Id);
                var response = MapToVarianceResponse(updatedVariance, updatedVariance.Project);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<VarianceOrderResponse>> ApproveVarianceOrderAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(false)
                .Include(v => v.Project)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            if (variance.Status != VarianceStatus.Submitted)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Only submitted variance orders can be approved"));
                return serviceResponse;
            }

            // Check if new project amount would be sufficient
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == variance.ProjectId);

            if (project == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Project not found"));
                return serviceResponse;
            }

            var (isValid, error) = await ValidateProjectAmountSufficientAsync(
                variance.ProjectId,
                project.Amount,
                variance.TotalAmount);

            if (!isValid)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(error));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();

            try
            {
                // Update variance status
                variance.Status = VarianceStatus.Approved;
                variance.ApprovedDate = DateTime.UtcNow;
                variance.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ProjectVariance>().UpdateAsync(variance);

                // Update project amount to include approved variance
                project.Amount += variance.TotalAmount;
                project.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Domains.Project>().UpdateAsync(project);

                // CRITICAL: Create payment stage adjustments for pro-rata redistribution
                await CreatePaymentStageAdjustmentsAsync(variance.ProjectId, variance.Id, project.Amount);

                // Update status for all stages since variance changed project amount
                var allStages = await _tenantUow.GetRepository<ProjectPaymentTermStage>()
                    .Table(false)
                    .Include(s => s.ProjectPaymentTerm)
                    .Where(s => s.ProjectPaymentTerm.ProjectId == variance.ProjectId)
                    .ToListAsync();

                foreach (var stage in allStages)
                {
                    await UpdatePaymentStageStatusAsync(stage.Id);
                }

                _tenantUow.CommitTransaction();

                var updatedVariance = await GetVarianceWithDetailsAsync(variance.Id);
                var response = MapToVarianceResponse(updatedVariance, updatedVariance.Project);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<VarianceOrderResponse>> RejectVarianceOrderAsync(Guid id, RejectVarianceOrderRequest request)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            if (string.IsNullOrWhiteSpace(request?.Reason))
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Rejection reason is required"));
                return serviceResponse;
            }

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(false)
                .Include(v => v.Project)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            if (variance.Status != VarianceStatus.Submitted)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Only submitted variance orders can be rejected"));
                return serviceResponse;
            }

            try
            {
                variance.Status = VarianceStatus.Rejected;
                variance.RejectedDate = DateTime.UtcNow;
                variance.RejectionReason = request.Reason;
                variance.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ProjectVariance>().UpdateAsync(variance);

                var updatedVariance = await GetVarianceWithDetailsAsync(variance.Id);
                var response = MapToVarianceResponse(updatedVariance, updatedVariance.Project);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<VarianceOrderResponse>> VoidVarianceOrderAsync(
            Guid id,
            VoidVarianceOrderRequest request,
            Guid currentUserId)
        {
            var serviceResponse = new ServiceResponse<VarianceOrderResponse>();

            // Validate request
            var validationResult = await new VoidVarianceOrderRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var variance = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(false)
                .Include(v => v.Project)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (variance == null)
            {
                serviceResponse.AddError(_errorMessage.BadRequest("Variance order not found"));
                return serviceResponse;
            }

            // Can only void Approved variances
            if (variance.Status != VarianceStatus.Approved)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_VARIANCE_CANNOT_VOID_NON_APPROVED.ToString()));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();

            try
            {
                // STEP 1: Update variance status
                variance.Status = VarianceStatus.Voided;
                variance.VoidedDate = DateTime.UtcNow;
                variance.VoidedBy = currentUserId;
                variance.VoidReason = request.Reason;
                variance.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ProjectVariance>().UpdateAsync(variance);

                // STEP 2: Get project
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(false)
                    .FirstOrDefaultAsync(p => p.Id == variance.ProjectId);

                if (project == null)
                {
                    _tenantUow.RollbackTransaction();
                    serviceResponse.AddError(_errorMessage.BadRequest("Project not found"));
                    return serviceResponse;
                }

                // STEP 3: Delete ALL adjustment records for this project (not just this variance)
                var allAdjustments = await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>()
                    .Table(false)
                    .Where(a => a.ProjectId == variance.ProjectId && !a.IsDeleted)
                    .ToListAsync();

                foreach (var adjustment in allAdjustments)
                {
                    await _tenantUow.GetRepository<ProjectPaymentStageAdjustment>().DeleteAsync(adjustment);
                }

                // STEP 4: Reset project amount to original (immutable baseline)
                project.Amount = project.OriginalAmount;

                // STEP 5: Get all remaining approved variances (excluding voided one), ordered by approval date
                var remainingVariances = await _tenantUow.GetRepository<ProjectVariance>()
                    .Table(true)
                    .Where(v => v.ProjectId == variance.ProjectId
                        && v.Status == VarianceStatus.Approved
                        && v.Id != variance.Id
                        && !v.IsDeleted)
                    .OrderBy(v => v.ApprovedDate)
                    .ToListAsync();

                // STEP 6: Incrementally reapply each remaining variance
                foreach (var remainingVariance in remainingVariances)
                {
                    // Update project amount incrementally
                    project.Amount += remainingVariance.TotalAmount;

                    // Recalculate adjustments with updated amount
                    await CreatePaymentStageAdjustmentsAsync(
                        remainingVariance.ProjectId,
                        remainingVariance.Id,
                        project.Amount);
                }

                // STEP 7: Save updated project
                project.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Domains.Project>().UpdateAsync(project);

                _tenantUow.CommitTransaction();

                var updatedVariance = await GetVarianceWithDetailsAsync(variance.Id);
                var response = MapToVarianceResponse(updatedVariance, updatedVariance.Project);

                // Add VoidedByName
                var voidedByUser = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(u => u.Id == currentUserId);

                if (voidedByUser != null)
                {
                    response.VoidedByName = voidedByUser.FullName;
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportVarianceOrdersAsync(Guid projectId, GetVarianceOrdersRequest request)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                var query = _tenantUow.GetRepository<ProjectVariance>()
                    .Table(true)
                    .Include(v => v.Project)
                        .ThenInclude(p => p.Lead)
                            .ThenInclude(l => l.Client)
                    .Include(v => v.Project)
                        .ThenInclude(p => p.ProjectHandlers)
                            .ThenInclude(ph => ph.User)
                    .Where(v => !v.IsDeleted);

                // Apply filters
                query = query.Where(v => v.ProjectId == projectId);

                if (request.Status.HasValue)
                {
                    query = query.Where(v => v.Status == request.Status.Value);
                }

                // Order by variance number descending
                query = query.OrderByDescending(v => v.VarianceNumber);

                var variances = await query.ToListAsync();

                // Fetch user information for CreatedByName
                var userIds = variances.Select(v => v.CreatedBy).Distinct().ToList();
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => userIds.Contains(u.Id))
                    .Select(u => new { u.Id, u.FullName })
                    .ToListAsync();

                var userDict = users.ToDictionary(u => u.Id, u => u.FullName);

                // Prepare export data
                var exportData = variances.Select(v => new
                {
                    VarianceCode = v.VarianceCode,
                    ItemsSummary = v.Description,
                    ClientName = v.Project?.Lead?.Client?.Name ?? "",
                    PersonInCharge = v.Project?.ProjectHandlers?.FirstOrDefault()?.User?.FullName ?? "",
                    CreatedByName = userDict.TryGetValue(v.CreatedBy, out var fullName) ? fullName : "",
                    TotalAmount = v.TotalAmount,
                    Status = v.Status.ToString(),
                    CreatedAt = v.CreatedAt,
                    ModifiedAt = v.ModifiedAt
                }).ToList();

                // Generate Excel file using ClosedXML
                using (var workbook = new ClosedXML.Excel.XLWorkbook())
                {
                    var worksheet = workbook.Worksheets.Add("Variance Orders");

                    // Add headers
                    worksheet.Cell(1, 1).Value = "Variance Code";
                    worksheet.Cell(1, 2).Value = "Items Summary";
                    worksheet.Cell(1, 3).Value = "Client Name";
                    worksheet.Cell(1, 4).Value = "Person In Charge";
                    worksheet.Cell(1, 5).Value = "Created By";
                    worksheet.Cell(1, 6).Value = "Total Amount";
                    worksheet.Cell(1, 7).Value = "Status";
                    worksheet.Cell(1, 8).Value = "Created At";
                    worksheet.Cell(1, 9).Value = "Modified At";

                    // Style headers
                    var headerRow = worksheet.Range(1, 1, 1, 9);
                    headerRow.Style.Font.Bold = true;
                    headerRow.Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.LightGray;

                    // Add data
                    int row = 2;
                    foreach (var item in exportData)
                    {
                        worksheet.Cell(row, 1).Value = item.VarianceCode;
                        worksheet.Cell(row, 2).Value = item.ItemsSummary;
                        worksheet.Cell(row, 3).Value = item.ClientName;
                        worksheet.Cell(row, 4).Value = item.PersonInCharge;
                        worksheet.Cell(row, 5).Value = item.CreatedByName;
                        worksheet.Cell(row, 6).Value = item.TotalAmount;
                        worksheet.Cell(row, 7).Value = item.Status;
                        worksheet.Cell(row, 8).Value = item.CreatedAt;
                        worksheet.Cell(row, 9).Value = item.ModifiedAt;
                        row++;
                    }

                    // Auto-fit columns
                    worksheet.Columns().AdjustToContents();

                    // Convert to byte array
                    using (var stream = new System.IO.MemoryStream())
                    {
                        workbook.SaveAs(stream);
                        serviceResponse.Data = stream.ToArray();
                    }
                }

                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        // Helper methods for variance orders
        private async Task<int> GenerateVarianceNumberAsync(Guid projectId)
        {
            var count = await _tenantUow.GetRepository<ProjectVariance>()
                .Table(true)
                .CountAsync(v => v.ProjectId == projectId);

            return count + 1;
        }

        private async Task<ProjectVariance> GetVarianceWithDetailsAsync(Guid id)
        {
            return await _tenantUow.GetRepository<ProjectVariance>()
                .Table(true)
                .Include(v => v.Rows)
                .Include(v => v.Project)
                .FirstOrDefaultAsync(v => v.Id == id);
        }

        private VarianceOrderResponse MapToVarianceResponse(ProjectVariance variance, Domains.Project project)
        {
            var response = new VarianceOrderResponse
            {
                Id = variance.Id,
                ProjectId = variance.ProjectId,
                ProjectCode = project?.ProjectCode,
                ProjectName = project?.Lead?.Property?.PropertyName,
                VarianceNumber = variance.VarianceNumber,
                VarianceCode = variance.VarianceCode,
                Description = variance.Description,
                Remarks = variance.Remarks,
                DiscountPercentage = variance.DiscountPercentage,
                DiscountAmount = variance.DiscountAmount,
                ShowDiscountColumn = variance.ShowDiscountColumn,
                ShowTaxColumn = variance.ShowTaxColumn,
                TotalAmount = variance.TotalAmount,
                Status = variance.Status,
                SubmittedDate = variance.SubmittedDate,
                ApprovedDate = variance.ApprovedDate,
                RejectedDate = variance.RejectedDate,
                RejectionReason = variance.RejectionReason,
                VoidedBy = variance.VoidedBy,
                VoidedDate = variance.VoidedDate,
                VoidReason = variance.VoidReason,
                CreatedBy = variance.CreatedBy,
                CreatedAt = variance.CreatedAt,
                ModifiedAt = variance.ModifiedAt,
                Rows = variance.Rows?.Select(r => new VarianceOrderRowResponse
                {
                    Id = r.Id,
                    CategoryId = r.CategoryId,
                    Index = r.Index,
                    ParentRowId = r.ParentRowId,
                    IsSubHeading = r.IsSubHeading,
                    Description = r.Description,
                    Quantity = r.Quantity,
                    Unit = r.Unit,
                    CostPerUnit = r.CostPerUnit,
                    UnitPrice = r.UnitPrice,
                    DiscountAmount = r.DiscountAmount,
                    DiscountPercentage = r.DiscountPercentage,
                    ItemId = r.ItemId,
                    ItemName = r.ItemName,
                    TaxPercentage = r.TaxPercentage,
                    Amount = r.Amount,
                    Remarks = r.Remarks,
                    IsHighlight = r.IsHightlight,
                    IsOmission = r.IsOmission
                }).OrderBy(r => r.Index).ToList() ?? new List<VarianceOrderRowResponse>()
            };

            return response;
        }

        #endregion

        #region Profit Margin & Cost Estimate

        public async Task<ServiceResponse<ProfitMarginDetailResponse>> GetProfitMarginDetailAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<ProfitMarginDetailResponse>();

            try
            {
                // Get project
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Load budget cost percentage from settings (default 70%)
                // TODO: Load from configuration/settings when admin settings API is implemented
                var budgetCostPercentage = 0.70m;

                // Get quotation with rows
                var quotation = await _tenantUow.GetRepository<ProjectQuotation>()
                    .Table(true)
                    .Include(q => q.Rows)
                    .FirstOrDefaultAsync(q => q.Id == project.QuotationId);

                // Get approved variance orders with rows
                var approvedVarianceOrders = await _tenantUow.GetRepository<ProjectVariance>()
                    .Table(true)
                    .Include(vo => vo.Rows)
                    .Where(vo => vo.ProjectId == projectId && vo.Status == VarianceStatus.Approved)
                    .ToListAsync();

                // Get all vendor invoices for this project (excluding voided)
                var vendorInvoices = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .Where(vi => vi.ProjectId == projectId && vi.Status != InvoiceStatus.Voided)
                    .ToListAsync();

                // Get vendor quote estimates for this project
                var vendorQuotes = await _tenantUow.GetRepository<ProjectCategoryCostEstimate>()
                    .Table(true)
                    .Where(ce => ce.ProjectId == projectId)
                    .ToListAsync();

                // Calculate quotation value per category (base quotation + approved variance orders)
                var categoryQuotationValues = new Dictionary<Guid, decimal>();

                // Add base quotation amounts
                if (quotation?.Rows != null)
                {
                    foreach (var row in quotation.Rows.Where(r => r.CategoryId.HasValue && r.Amount.HasValue))
                    {
                        if (!categoryQuotationValues.ContainsKey(row.CategoryId.Value))
                            categoryQuotationValues[row.CategoryId.Value] = 0m;

                        categoryQuotationValues[row.CategoryId.Value] += row.Amount.Value;
                    }
                }

                // Add approved variance order amounts
                foreach (var varianceOrder in approvedVarianceOrders)
                {
                    foreach (var row in varianceOrder.Rows.Where(r => r.CategoryId.HasValue && r.Amount.HasValue))
                    {
                        if (!categoryQuotationValues.ContainsKey(row.CategoryId.Value))
                            categoryQuotationValues[row.CategoryId.Value] = 0m;

                        categoryQuotationValues[row.CategoryId.Value] += row.Amount.Value;
                    }
                }

                // Collect ALL category IDs (quotation + variance orders + invoices + quotes)
                // This includes expense-only categories (e.g., Commission, Photoshoot)
                var categoryIds = new HashSet<Guid>();
                categoryIds.UnionWith(categoryQuotationValues.Keys);
                categoryIds.UnionWith(vendorInvoices.Where(vi => vi.CategoryId.HasValue).Select(vi => vi.CategoryId.Value));
                categoryIds.UnionWith(vendorQuotes.Select(vq => vq.CategoryId));

                // Get category details with display order
                var categories = await _tenantUow.GetRepository<BuildLah.Inventory.Domains.Category>()
                    .Table(true)
                    .Where(c => categoryIds.Contains(c.Id))
                    .ToListAsync();

                var categoryDict = categories.ToDictionary(c => c.Id);

                // Calculate profit margin per category
                var categoryProfitMargins = new List<CategoryProfitMargin>();

                foreach (var category in categories.OrderBy(c => c.DisplayOrder))
                {
                    var categoryId = category.Id;

                    // Column 3: Quotation Value (including approved variance orders)
                    var quotationValue = categoryQuotationValues.ContainsKey(categoryId)
                        ? categoryQuotationValues[categoryId]
                        : 0m;

                    // Column 4: Budgeted Cost = Quotation Value × Budget Cost Percentage
                    var budgetedCost = quotationValue * budgetCostPercentage;

                    // Column 5: Vendor Quote Received (manual user input)
                    var vendorQuote = vendorQuotes.FirstOrDefault(vq => vq.CategoryId == categoryId);
                    var vendorQuoteReceived = vendorQuote?.VendorQuoteReceived ?? 0m;

                    // Column 6: Budget Status
                    BudgetStatus budgetStatus;
                    if (vendorQuoteReceived == 0)
                        budgetStatus = BudgetStatus.NotAvailable;
                    else if (budgetedCost >= vendorQuoteReceived)
                        budgetStatus = BudgetStatus.WithinBudget;
                    else
                        budgetStatus = BudgetStatus.OverBudget;

                    // Column 7: Total Incurred Cost (actual vendor invoices)
                    var totalIncurredCost = vendorInvoices
                        .Where(vi => vi.CategoryId == categoryId)
                        .Sum(vi => vi.TotalAmount);

                    // Column 8: Profit = Quotation Value - Total Incurred Cost
                    var profit = quotationValue - totalIncurredCost;

                    // Column 9: Profit Margin % = (Profit / Quotation Value) × 100
                    // Show negative percentages if profit is negative
                    var profitMarginPercentage = quotationValue > 0
                        ? (profit / quotationValue) * 100
                        : 0m;

                    categoryProfitMargins.Add(new CategoryProfitMargin
                    {
                        CategoryId = categoryId,
                        ScopeOfWork = category.Name,
                        DisplayOrder = category.DisplayOrder,
                        QuotationValue = quotationValue,
                        BudgetedCost = budgetedCost,
                        VendorQuoteReceived = vendorQuoteReceived,
                        BudgetStatus = budgetStatus,
                        TotalIncurredCost = totalIncurredCost,
                        Profit = profit,
                        ProfitMarginPercentage = profitMarginPercentage
                    });
                }

                // Add row numbers (sequential)
                int rowNumber = 1;
                foreach (var item in categoryProfitMargins)
                {
                    item.RowNumber = rowNumber++;
                }

                // Calculate summary metrics
                // Total Contract Value = Sum of all quotation values (including variance orders)
                var totalContractValue = categoryProfitMargins.Sum(c => c.QuotationValue);

                // Estimated Profit = Sum of (QuotationValue - VendorQuoteReceived)
                var estimatedProfit = categoryProfitMargins.Sum(c => c.QuotationValue - c.VendorQuoteReceived);

                // Estimated Profit Margin %
                var estimatedProfitMarginPercentage = totalContractValue > 0
                    ? (estimatedProfit / totalContractValue) * 100
                    : 0m;

                // Actual Profit = Sum of (QuotationValue - TotalIncurredCost)
                var actualProfit = categoryProfitMargins.Sum(c => c.Profit);

                // Actual Profit Margin %
                var actualProfitMarginPercentage = totalContractValue > 0
                    ? (actualProfit / totalContractValue) * 100
                    : 0m;

                // Total Incurred Cost Across All
                var totalIncurredCostAcrossAll = categoryProfitMargins.Sum(c => c.TotalIncurredCost);

                var response = new ProfitMarginDetailResponse
                {
                    ProjectId = project.Id,
                    ProjectCode = project.ProjectCode,
                    ProjectName = project.Lead?.Property?.PropertyName,
                    TotalContractValue = totalContractValue,
                    EstimatedProfit = estimatedProfit,
                    EstimatedProfitMarginPercentage = estimatedProfitMarginPercentage,
                    ActualProfit = actualProfit,
                    ActualProfitMarginPercentage = actualProfitMarginPercentage,
                    TotalIncurredCostAcrossAll = totalIncurredCostAcrossAll,
                    Categories = categoryProfitMargins // Already ordered by DisplayOrder
                };

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> UpdateCategoryCostEstimateAsync(Guid projectId, Guid categoryId, UpdateCostEstimateRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                // Validate request
                var validator = new UpdateCostEstimateRequestValidator();
                var validationResult = await validator.ValidateAsync(request);
                if (!validationResult.IsValid)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.First().ErrorMessage));
                    return serviceResponse;
                }

                // Check if project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if category exists
                var category = await _tenantUow.GetRepository<Inventory.Domains.Category>()
                    .Table(true)
                    .FirstOrDefaultAsync(c => c.Id == categoryId);

                if (category == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_CATEGORY_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if vendor quote already exists
                var existingEstimate = await _tenantUow.GetRepository<ProjectCategoryCostEstimate>()
                    .Table(false)
                    .FirstOrDefaultAsync(ce => ce.ProjectId == projectId && ce.CategoryId == categoryId);

                if (existingEstimate != null)
                {
                    // Update existing vendor quote
                    existingEstimate.VendorQuoteReceived = request.VendorQuoteReceived;
                    existingEstimate.ModifiedAt = DateTime.UtcNow;
                    await _tenantUow.GetRepository<ProjectCategoryCostEstimate>().UpdateAsync(existingEstimate);
                }
                else
                {
                    // Create new vendor quote
                    var newEstimate = new ProjectCategoryCostEstimate
                    {
                        ProjectId = projectId,
                        CategoryId = categoryId,
                        VendorQuoteReceived = request.VendorQuoteReceived,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _tenantUow.GetRepository<ProjectCategoryCostEstimate>().InsertAsync(newEstimate);
                }

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        public async Task<ServiceResponse<PagedList<ProjectConstructionProgressListingResponse>>> GetProjectConstructionProgressListingAsync(ProjectConstructionProgressListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectConstructionProgressListingResponse>>();
            try
            {
                var validationResult = await new ProjectConstructionProgressListingRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                var warrantyQuery = _tenantUow.GetRepository<WarrantyForm>()
                    .Table(true)
                    .Where(form => form.ProjectId == request.ProjectId);

                var handoverQuery = _tenantUow.GetRepository<HandoverForm>()
                    .Table(true)
                    .Where(form => form.ProjectId == request.ProjectId);

                var siteUpdateQuery = _tenantUow.GetRepository<SiteUpdateForm>()
                    .Table(true)
                    .Where(form => form.ProjectId == request.ProjectId);

                var defectChecklistQuery = _tenantUow.GetRepository<DefectChecklistForm>()
                    .Table(true)
                    .Where(form => form.ProjectId == request.ProjectId);

                if (request.DateFrom.HasValue)
                {
                    var fromDate = request.DateFrom.Value;
                    warrantyQuery = warrantyQuery.Where(form => form.CreatedAt >= fromDate);
                    handoverQuery = handoverQuery.Where(form => form.CreatedAt >= fromDate);
                    siteUpdateQuery = siteUpdateQuery.Where(form => form.CreatedAt >= fromDate);
                    defectChecklistQuery = defectChecklistQuery.Where(form => form.CreatedAt >= fromDate);
                }

                if (request.DateTo.HasValue)
                {
                    var toDate = request.DateTo.Value;
                    warrantyQuery = warrantyQuery.Where(form => form.CreatedAt <= toDate);
                    handoverQuery = handoverQuery.Where(form => form.CreatedAt <= toDate);
                    siteUpdateQuery = siteUpdateQuery.Where(form => form.CreatedAt <= toDate);
                    defectChecklistQuery = defectChecklistQuery.Where(form => form.CreatedAt <= toDate);
                }

                if (request.IsDraft.HasValue)
                {
                    var status = request.IsDraft.Value ? FormStatus.Draft : FormStatus.Submitted;
                    warrantyQuery = warrantyQuery.Where(form => form.Status == status);
                    handoverQuery = handoverQuery.Where(form => form.Status == status);
                    siteUpdateQuery = siteUpdateQuery.Where(form => form.Status == status);
                    defectChecklistQuery = defectChecklistQuery.Where(form => form.Status == status);
                }

                if (request.FormType.HasValue)
                {
                    warrantyQuery = request.FormType == ProjectFormType.WarrantyForm
                        ? warrantyQuery
                        : warrantyQuery.Where(_ => false);

                    handoverQuery = request.FormType == ProjectFormType.HandoverForm
                        ? handoverQuery
                        : handoverQuery.Where(_ => false);

                    siteUpdateQuery = request.FormType == ProjectFormType.SiteUpdateForm
                        ? siteUpdateQuery
                        : siteUpdateQuery.Where(_ => false);

                    defectChecklistQuery = request.FormType == ProjectFormType.DefectChecklistForm
                        ? defectChecklistQuery
                        : defectChecklistQuery.Where(_ => false);
                }

                var combinedQuery = warrantyQuery.Select(form => new
                {
                    Id = form.Id,
                    ProjectId = form.ProjectId,
                    CreatedAt = form.CreatedAt,
                    CreatedById = form.CreatedBy,
                    DocumentAttachmentId = form.DocumentAttachmentId,
                    Status = form.Status,
                    Type = ProjectFormType.WarrantyForm
                })
                .Concat(handoverQuery.Select(form => new
                {
                    Id = form.Id,
                    ProjectId = form.ProjectId,
                    CreatedAt = form.CreatedAt,
                    CreatedById = form.CreatedBy,
                    DocumentAttachmentId = form.DocumentAttachmentId,
                    Status = form.Status,
                    Type = ProjectFormType.HandoverForm
                }))
                .Concat(siteUpdateQuery.Select(form => new
                {
                    Id = form.Id,
                    ProjectId = form.ProjectId,
                    CreatedAt = form.CreatedAt,
                    CreatedById = form.CreatedBy,
                    DocumentAttachmentId = form.DocumentAttachmentId,
                    Status = form.Status,
                    Type = ProjectFormType.SiteUpdateForm
                }))
                .Concat(defectChecklistQuery.Select(form => new
                {
                    Id = form.Id,
                    ProjectId = form.ProjectId,
                    CreatedAt = form.CreatedAt,
                    CreatedById = form.CreatedBy,
                    DocumentAttachmentId = form.DocumentAttachmentId,
                    Status = form.Status,
                    Type = ProjectFormType.DefectChecklistForm
                }));

                combinedQuery = combinedQuery.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var totalCount = await combinedQuery.CountAsync();
                var resultItems = await combinedQuery.Skip(request.Skip).Take(request.Take).ToListAsync();

                var userIds = resultItems.Select(item => item.CreatedById).Distinct().ToList();
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => userIds.Contains(u.Id))
                    .Select(u => new { u.Id, u.FullName })
                    .ToListAsync();

                var userDict = users.ToDictionary(u => u.Id, u => u.FullName);

                var attachmentIdList = resultItems
                    .Where(item => item.DocumentAttachmentId.HasValue)
                    .Select(item => item.DocumentAttachmentId!.Value)
                    .Distinct()
                    .ToList();

                var attachmentDict = new Dictionary<Guid, BuildLah.Attachment.Dtos.AttachmentResponse>();
                foreach (var attachmentId in attachmentIdList)
                {
                    var attachmentResponse = await _attachmentService.GetAttachmentByIdAsync(attachmentId);
                    if (attachmentResponse.Result == Result.Succeeded && attachmentResponse.Data != null)
                    {
                        attachmentDict[attachmentId] = attachmentResponse.Data;
                    }
                }

                var response = resultItems.Select(item => new ProjectConstructionProgressListingResponse
                {
                    Id = item.Id,
                    ProjectId = item.ProjectId,
                    CreatedAt = item.CreatedAt,
                    CreatedByName = userDict.TryGetValue(item.CreatedById, out var fullName) ? fullName : string.Empty,
                    DocumentAttachmentId = item.DocumentAttachmentId,
                    DocumentDownloadUrl = item.DocumentAttachmentId.HasValue && attachmentDict.TryGetValue(item.DocumentAttachmentId.Value, out var attachment)
                        ? attachment.DownloadUrl
                        : null,
                    DocumentFileName = item.DocumentAttachmentId.HasValue && attachmentDict.TryGetValue(item.DocumentAttachmentId.Value, out var attachmentName)
                        ? attachmentName.FileName
                        : null,
                    Status = item.Status,
                    Type = item.Type
                }).ToList();

                var pagedResponse = new PagedList<ProjectConstructionProgressListingResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #region Handover Form

        public async Task<ServiceResponse<HandoverFormDetailResponse>> GetHandoverFormByIdAsync(Guid handoverFormId)
        {
            var serviceResponse = new ServiceResponse<HandoverFormDetailResponse>();
            try
            {
                var handoverForm = await _tenantUow.GetRepository<HandoverForm>()
                    .Table(true)
                    .FirstOrDefaultAsync(hf => hf.Id == handoverFormId);

                if (handoverForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_HANDOVER_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var handoverDocument = await GetDocumentAttachmentAsync(handoverForm.DocumentAttachmentId, serviceResponse);

                serviceResponse.Data = new HandoverFormDetailResponse
                {
                    Id = handoverForm.Id,
                    ProjectId = handoverForm.ProjectId,
                    ClientName = handoverForm.ClientName,
                    ContactName = handoverForm.ContactName,
                    ContactAddress = handoverForm.ContactAddress,
                    CreatedAt = handoverForm.CreatedAt,
                    ProjectCode = handoverForm.ProjectCode,
                    ConsultantUserId = handoverForm.ConsultantUserId,
                    RequiredWorkingDays = handoverForm.RequiredWorkingDays,
                    CreatedBy = handoverForm.CreatedBy,
                    DocumentAttachmentId = handoverForm.DocumentAttachmentId,
                    DocumentDownloadUrl = handoverDocument?.DownloadUrl,
                    DocumentFileName = handoverDocument?.FileName,
                    Status = handoverForm.Status
                };

                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<Guid>> CreateHandoverFormAsync(Guid userId, CreateHandoverFormRequest request)
        {
            var serviceResponse = new ServiceResponse<Guid>();
            try
            {
                var validationResult = await new CreateHandoverFormRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if handover form already exists for this project (1-to-1 relationship)
                var existingHandoverForm = await _tenantUow.GetRepository<HandoverForm>()
                    .Table(true)
                    .FirstOrDefaultAsync(hf => hf.ProjectId == request.ProjectId);

                if (existingHandoverForm != null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_HANDOVER_FORM_ALREADY_EXISTS.ToString()));
                    return serviceResponse;
                }

                // Verify consultant user exists
                var consultantUser = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(u => u.Id == request.ConsultantUserId);

                if (consultantUser == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Create the handover form entity
                var handoverForm = new HandoverForm
                {
                    ProjectId = request.ProjectId,
                    ClientName = request.ClientName,
                    ContactName = request.ContactName,
                    ContactAddress = request.ContactAddress,
                    ProjectCode = request.ProjectCode,
                    ConsultantUserId = request.ConsultantUserId,
                    RequiredWorkingDays = request.RequiredWorkingDays,
                    CreatedBy = userId,
                    DocumentAttachmentId = null,
                    Status = Models.FormStatus.Submitted,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<HandoverForm>().InsertAsync(handoverForm);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Handover form created for project '{project.ProjectName}'.",
                    CreatedBy = userId,
                    ModuleId = handoverForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = handoverForm.Id;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteHandoverFormAsync(Guid userId, Guid handoverFormId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var handoverForm = await _tenantUow.GetRepository<HandoverForm>()
                    .Table(true)
                    .Include(hf => hf.Project)
                    .FirstOrDefaultAsync(hf => hf.Id == handoverFormId);

                if (handoverForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_HANDOVER_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectName = handoverForm.Project?.ProjectName ?? "Unknown";

                // Delete the handover form
                await _tenantUow.GetRepository<HandoverForm>().DeleteAsync(handoverForm);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Handover form deleted for project '{projectName}'.",
                    CreatedBy = userId,
                    ModuleId = handoverForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Warranty Form

        public async Task<ServiceResponse<WarrantyFormDetailResponse>> GetWarrantyFormByIdAsync(Guid warrantyFormId)
        {
            var serviceResponse = new ServiceResponse<WarrantyFormDetailResponse>();
            try
            {
                var warrantyForm = await _tenantUow.GetRepository<WarrantyForm>()
                    .Table(true)
                    .FirstOrDefaultAsync(wf => wf.Id == warrantyFormId);

                if (warrantyForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_WARRANTY_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var warrantyDocument = await GetDocumentAttachmentAsync(warrantyForm.DocumentAttachmentId, serviceResponse);

                serviceResponse.Data = new WarrantyFormDetailResponse
                {
                    Id = warrantyForm.Id,
                    ProjectId = warrantyForm.ProjectId,
                    ClientName = warrantyForm.ClientName,
                    ContactName = warrantyForm.ContactName,
                    ContactAddress = warrantyForm.ContactAddress,
                    CreatedAt = warrantyForm.CreatedAt,
                    ProjectCode = warrantyForm.ProjectCode,
                    ConsultantUserId = warrantyForm.ConsultantUserId,
                    RequiredWorkingDays = warrantyForm.RequiredWorkingDays,
                    DateOfHandover = warrantyForm.DateOfHandover,
                    WarrantyValidUntilDate = warrantyForm.WarrantyValidUntilDate,
                    CreatedBy = warrantyForm.CreatedBy,
                    DocumentAttachmentId = warrantyForm.DocumentAttachmentId,
                    DocumentDownloadUrl = warrantyDocument?.DownloadUrl,
                    DocumentFileName = warrantyDocument?.FileName,
                    Status = warrantyForm.Status
                };

                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<Guid>> CreateWarrantyFormAsync(Guid userId, CreateWarrantyFormRequest request)
        {
            var serviceResponse = new ServiceResponse<Guid>();
            try
            {
                var validationResult = await new CreateWarrantyFormRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if warranty form already exists for this project (1-to-1 relationship)
                var existingWarrantyForm = await _tenantUow.GetRepository<WarrantyForm>()
                    .Table(true)
                    .FirstOrDefaultAsync(wf => wf.ProjectId == request.ProjectId);

                if (existingWarrantyForm != null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_WARRANTY_FORM_ALREADY_EXISTS.ToString()));
                    return serviceResponse;
                }

                // Verify consultant user exists
                var consultantUser = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(u => u.Id == request.ConsultantUserId);

                if (consultantUser == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Create the warranty form entity
                var warrantyForm = new WarrantyForm
                {
                    ProjectId = request.ProjectId,
                    ClientName = request.ClientName,
                    ContactName = request.ContactName,
                    ContactAddress = request.ContactAddress,
                    ProjectCode = request.ProjectCode,
                    ConsultantUserId = request.ConsultantUserId,
                    RequiredWorkingDays = request.RequiredWorkingDays,
                    DateOfHandover = request.DateOfHandover,
                    WarrantyValidUntilDate = request.WarrantyValidUntilDate,
                    CreatedBy = userId,
                    DocumentAttachmentId = null,
                    Status = Models.FormStatus.Submitted,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<WarrantyForm>().InsertAsync(warrantyForm);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Warranty form created for project '{project.ProjectName}'.",
                    CreatedBy = userId,
                    ModuleId = warrantyForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = warrantyForm.Id;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<Guid>> UpsertDefectChecklistFormAsync(Guid userId, string tenantId, UpsertDefectChecklistFormRequest request, string userFullName)
        {
            var serviceResponse = new ServiceResponse<Guid>();
            try
            {
                var validationResult = await new UpsertDefectChecklistFormRequestValidator(_attachmentSettings).ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check if defect checklist form already exists for this project
                var existingDefectChecklistForm = await _tenantUow.GetRepository<DefectChecklistForm>()
                    .Table(false)
                    .FirstOrDefaultAsync(d => d.ProjectId == request.ProjectId);

                var checklistRequests = request.Checklist ?? new List<UpsertDefectChecklistItem>();
                var checklistItems = new List<DefectChecklistItemWithAttachments>();
                foreach (var checklistItem in checklistRequests)
                {
                    var beforeExisting = checklistItem.BeforeExisting ?? new List<FormAttachment>();
                    var beforeUploadResult = await UploadDefectChecklistAttachmentsAsync(
                        request.ProjectId,
                        checklistItem.BeforeAttachments,
                        userId,
                        tenantId,
                        userFullName);
                    if (beforeUploadResult.Result == Result.Failed)
                    {
                        serviceResponse.AddError(beforeUploadResult.Error);
                        return serviceResponse;
                    }

                    var afterExisting = checklistItem.AfterExisting ?? new List<FormAttachment>();
                    var afterUploadResult = await UploadDefectChecklistAttachmentsAsync(
                        request.ProjectId,
                        checklistItem.AfterAttachments,
                        userId,
                        tenantId,
                        userFullName);
                    if (afterUploadResult.Result == Result.Failed)
                    {
                        serviceResponse.AddError(afterUploadResult.Error);
                        return serviceResponse;
                    }

                    // Combine existing and new attachments, but only save AttachmentId (not URLs)
                    var allBeforeAttachments = beforeExisting.Concat(beforeUploadResult.Data).ToList();
                    var allAfterAttachments = afterExisting.Concat(afterUploadResult.Data).ToList();

                    // Create items with only AttachmentId for storage (URLs will be generated on retrieval)
                    checklistItems.Add(new DefectChecklistItemWithAttachments
                    {
                        ChecklistName = checklistItem.ChecklistName ?? string.Empty,
                        BeforeAttachments = allBeforeAttachments.Select(a => new FormAttachment
                        {
                            AttachmentId = a.AttachmentId,
                            DisplayUrl = string.Empty, // Not stored in DB
                            FileName = string.Empty // Not stored in DB
                        }).ToList(),
                        BeforeRemarks = checklistItem.BeforeRemarks,
                        AfterAttachments = allAfterAttachments.Select(a => new FormAttachment
                        {
                            AttachmentId = a.AttachmentId,
                            DisplayUrl = string.Empty, // Not stored in DB
                            FileName = string.Empty // Not stored in DB
                        }).ToList(),
                        AfterRemarks = checklistItem.AfterRemarks,
                        ChecklistStatus = checklistItem.ChecklistStatus
                    });
                }

                var checklistJson = JsonSerializer.Serialize(checklistItems);

                Guid formId;
                if (existingDefectChecklistForm == null)
                {
                    // Create new form
                    var defectChecklistForm = new DefectChecklistForm
                    {
                        ProjectId = request.ProjectId,
                        ProjectName = request.ProjectName,
                        Checklist = checklistJson,
                        Status = request.Status,
                        CreatedAt = DateTime.UtcNow,
                        CreatedBy = userId
                    };

                    await _tenantUow.GetRepository<DefectChecklistForm>().InsertAsync(defectChecklistForm);

                    _tenantUow.CommitTransaction();

                    await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                    {
                        TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                        TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                        Description = $"Defect checklist form created for project '{project.ProjectName}'.",
                        CreatedBy = userId,
                        ModuleId = defectChecklistForm.Id.ToString(),
                        SubModule = TenantLog.Enums.TenantSubModule.Project
                    });

                    formId = defectChecklistForm.Id;
                }
                else
                {
                    // Update existing form
                    // Check for attachments that exist in DB but are not in the new model
                    var existingChecklistItems = JsonSerializer.Deserialize<List<DefectChecklistItemWithAttachments>>(existingDefectChecklistForm.Checklist)
                        ?? new List<DefectChecklistItemWithAttachments>();

                    // Collect all existing attachment IDs from database
                    var existingAttachmentIds = new HashSet<Guid>();
                    foreach (var existingItem in existingChecklistItems)
                    {
                        foreach (var attachment in existingItem.BeforeAttachments)
                        {
                            existingAttachmentIds.Add(attachment.AttachmentId);
                        }
                        foreach (var attachment in existingItem.AfterAttachments)
                        {
                            existingAttachmentIds.Add(attachment.AttachmentId);
                        }
                    }

                    // Collect all attachment IDs from the new model (existing + newly uploaded)
                    var newAttachmentIds = new HashSet<Guid>();
                    foreach (var checklistItem in checklistItems)
                    {
                        foreach (var attachment in checklistItem.BeforeAttachments)
                        {
                            newAttachmentIds.Add(attachment.AttachmentId);
                        }
                        foreach (var attachment in checklistItem.AfterAttachments)
                        {
                            newAttachmentIds.Add(attachment.AttachmentId);
                        }
                    }

                    // Find attachments that exist in DB but are not in the new model
                    var attachmentsToDelete = existingAttachmentIds.Except(newAttachmentIds).ToList();

                    // Delete attachments that are no longer referenced
                    foreach (var attachmentId in attachmentsToDelete)
                    {
                        var deleteResult = await _attachmentService.DeleteAttachmentAsync(attachmentId);
                        if (deleteResult.Result == Result.Failed)
                        {
                            var errorMessage = deleteResult.Error?.Messages?.FirstOrDefault()?.Message ?? "Unknown error";
                            await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                            {
                                TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                                TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                                Description = $"Failed to delete attachment (ID: {attachmentId}) during defect checklist form update for project '{project.ProjectName}'. Error: {errorMessage}",
                                CreatedBy = userId,
                                ModuleId = existingDefectChecklistForm.Id.ToString(),
                                SubModule = TenantLog.Enums.TenantSubModule.Project
                            });
                        }
                    }

                    existingDefectChecklistForm.ProjectName = request.ProjectName;
                    existingDefectChecklistForm.Checklist = checklistJson;
                    existingDefectChecklistForm.Status = request.Status;

                    await _tenantUow.GetRepository<DefectChecklistForm>().UpdateAsync(existingDefectChecklistForm);

                    _tenantUow.CommitTransaction();

                    await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                    {
                        TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                        TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                        Description = $"Defect checklist form updated for project '{project.ProjectName}'.",
                        CreatedBy = userId,
                        ModuleId = existingDefectChecklistForm.Id.ToString(),
                        SubModule = TenantLog.Enums.TenantSubModule.Project
                    });

                    formId = existingDefectChecklistForm.Id;
                }

                serviceResponse.Data = formId;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<DefectChecklistFormDetailResponse>> GetDefectChecklistFormByIdAsync(Guid defectChecklistFormId)
        {
            var serviceResponse = new ServiceResponse<DefectChecklistFormDetailResponse>();
            try
            {
                var defectChecklistForm = await _tenantUow.GetRepository<DefectChecklistForm>()
                    .Table(true)
                    .FirstOrDefaultAsync(d => d.Id == defectChecklistFormId);

                if (defectChecklistForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_DEFECT_CHECKLIST_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var checklistItems = JsonSerializer.Deserialize<List<DefectChecklistItemWithAttachments>>(defectChecklistForm.Checklist)
                    ?? new List<DefectChecklistItemWithAttachments>();

                // Regenerate fresh URLs for all attachments
                foreach (var checklistItem in checklistItems)
                {
                    // Refresh BeforeAttachments URLs
                    var refreshedBeforeAttachments = new List<FormAttachment>();
                    foreach (var attachment in checklistItem.BeforeAttachments)
                    {
                        var refreshedAttachment = await RefreshFormAttachmentAsync(attachment.AttachmentId, serviceResponse);
                        if (refreshedAttachment != null)
                        {
                            refreshedBeforeAttachments.Add(refreshedAttachment);
                        }
                    }
                    checklistItem.BeforeAttachments = refreshedBeforeAttachments;

                    // Refresh AfterAttachments URLs
                    var refreshedAfterAttachments = new List<FormAttachment>();
                    foreach (var attachment in checklistItem.AfterAttachments)
                    {
                        var refreshedAttachment = await RefreshFormAttachmentAsync(attachment.AttachmentId, serviceResponse);
                        if (refreshedAttachment != null)
                        {
                            refreshedAfterAttachments.Add(refreshedAttachment);
                        }
                    }
                    checklistItem.AfterAttachments = refreshedAfterAttachments;
                }

                var defectChecklistDocument = await GetDocumentAttachmentAsync(defectChecklistForm.DocumentAttachmentId, serviceResponse);

                serviceResponse.Data = new DefectChecklistFormDetailResponse
                {
                    Id = defectChecklistForm.Id,
                    ProjectId = defectChecklistForm.ProjectId,
                    ProjectName = defectChecklistForm.ProjectName,
                    Checklist = checklistItems,
                    CreatedAt = defectChecklistForm.CreatedAt,
                    CreatedBy = defectChecklistForm.CreatedBy,
                    DocumentAttachmentId = defectChecklistForm.DocumentAttachmentId,
                    DocumentDownloadUrl = defectChecklistDocument?.DownloadUrl,
                    DocumentFileName = defectChecklistDocument?.FileName,
                    Status = defectChecklistForm.Status
                };

                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteDefectChecklistFormAsync(Guid userId, Guid defectChecklistFormId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var defectChecklistForm = await _tenantUow.GetRepository<DefectChecklistForm>()
                    .Table(false)
                    .Include(d => d.Project)
                    .FirstOrDefaultAsync(d => d.Id == defectChecklistFormId);

                if (defectChecklistForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_DEFECT_CHECKLIST_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectName = defectChecklistForm.Project?.ProjectName ?? "Unknown";

                await _tenantUow.GetRepository<DefectChecklistForm>().DeleteAsync(defectChecklistForm);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Defect checklist form deleted for project '{projectName}'.",
                    CreatedBy = userId,
                    ModuleId = defectChecklistForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteWarrantyFormAsync(Guid userId, Guid warrantyFormId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var warrantyForm = await _tenantUow.GetRepository<WarrantyForm>()
                    .Table(true)
                    .Include(wf => wf.Project)
                    .FirstOrDefaultAsync(wf => wf.Id == warrantyFormId);

                if (warrantyForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_WARRANTY_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectName = warrantyForm.Project?.ProjectName ?? "Unknown";

                // Delete the warranty form
                await _tenantUow.GetRepository<WarrantyForm>().DeleteAsync(warrantyForm);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Warranty form deleted for project '{projectName}'.",
                    CreatedBy = userId,
                    ModuleId = warrantyForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        private string GeneratePublicUrl(string projectCode)
        {
            if (string.IsNullOrWhiteSpace(_webClientBaseUrl))
            {
                return string.Empty;
            }

            // Generate URL format: {WebClientBaseUrl}project/{projectCode}
            // Example: http://localhost:4200/project/P-0001
            var baseUrl = _webClientBaseUrl.TrimEnd('/');
            return $"{baseUrl}/project/{projectCode}";
        }
        
        private decimal CalculateProjectProgress(DateTime? startedAt, DateTime? estimatedCompletionDate, DateTime? completedAt)
        {
            // If project is completed, return 100%
            if (completedAt.HasValue)
            {
                return 100;
            }

            // If start date is not available, return 0%
            if (!startedAt.HasValue)
            {
                return 0;
            }

            // If estimated completion date is not available, return 0%
            if (!estimatedCompletionDate.HasValue)
            {
                return 0;
            }

            var currentDate = DateTime.UtcNow;
            var startDate = startedAt.Value;
            var endDate = estimatedCompletionDate.Value;

            // If current date is before start date, return 0%
            if (currentDate < startDate)
            {
                return 0;
            }

            // If current date is after or equal to end date, return 100%
            if (currentDate >= endDate)
            {
                return 100;
            }

            // Calculate total days in project duration
            var totalDays = (endDate - startDate).TotalDays;

            // If total days is 0 or negative, return 0%
            if (totalDays <= 0)
            {
                return 0;
            }

            // Calculate days elapsed
            var daysElapsed = (currentDate - startDate).TotalDays;

            // Calculate percentage: (days elapsed / total days) * 100
            var progress = (decimal)(daysElapsed / totalDays) * 100;

            // Round to 2 decimal places and ensure it's between 0 and 100
            return Math.Round(Math.Max(0, Math.Min(100, progress)), 2);
        }

        /// <summary>
        /// Updates project's StartedAt and EstimatedCompletionDate based on all timeline items
        /// Takes the earliest StartAt as StartedAt and latest EndAt as EstimatedCompletionDate
        /// </summary>
        /// <param name="projectId">Project ID to update</param>
        private async Task UpdateProjectDatesFromTimelineAsync(Guid projectId)
        {
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(false)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null)
            {
                return;
            }

            // Get all timeline items for this project
            var timelines = await _tenantUow.GetRepository<ProjectTimeline>()
                .Table(false)
                .Where(t => t.ProjectId == projectId)
                .ToListAsync();

            if (!timelines.Any())
            {
                // If no timelines exist, don't update the dates (keep existing values)
                return;
            }

            // Find the earliest StartAt and latest EndAt
            var earliestStartAt = timelines.Min(t => t.StartAt);
            var latestEndAt = timelines.Max(t => t.EndAt);

            // Update project dates
            project.StartedAt = earliestStartAt;
            project.EstimatedCompletionDate = latestEndAt;
            project.ModifiedAt = DateTime.UtcNow;

            await _tenantUow.GetRepository<Domains.Project>().UpdateAsync(project);
        }

        #region Site Update Form

        public async Task<ServiceResponse<SiteUpdateFormDetailResponse>> GetSiteUpdateFormByIdAsync(Guid siteUpdateFormId)
        {
            var serviceResponse = new ServiceResponse<SiteUpdateFormDetailResponse>();
            try
            {
                var siteUpdateForm = await _tenantUow.GetRepository<SiteUpdateForm>()
                    .Table(true)
                    .FirstOrDefaultAsync(su => su.Id == siteUpdateFormId);

                if (siteUpdateForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_SITE_UPDATE_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var parsedUpdates = ParseSiteUpdates(siteUpdateForm.Updates);

                // Regenerate fresh URLs for all attachments
                foreach (var update in parsedUpdates)
                {
                    var refreshedPictures = new List<FormAttachment>();
                    foreach (var picture in update.Pictures)
                    {
                        var refreshedPicture = await RefreshFormAttachmentAsync(picture.AttachmentId, serviceResponse);
                        if (refreshedPicture != null)
                        {
                            refreshedPictures.Add(refreshedPicture);
                        }
                    }
                    update.Pictures = refreshedPictures;
                }

                var siteUpdateDocument = await GetDocumentAttachmentAsync(siteUpdateForm.DocumentAttachmentId, serviceResponse);

                serviceResponse.Data = new SiteUpdateFormDetailResponse
                {
                    Id = siteUpdateForm.Id,
                    ProjectId = siteUpdateForm.ProjectId,
                    ProjectManagerId = siteUpdateForm.ProjectManagerId,
                    ParsedUpdates = parsedUpdates,
                    CreatedAt = siteUpdateForm.CreatedAt,
                    CreatedBy = siteUpdateForm.CreatedBy,
                    DocumentAttachmentId = siteUpdateForm.DocumentAttachmentId,
                    DocumentDownloadUrl = siteUpdateDocument?.DownloadUrl,
                    DocumentFileName = siteUpdateDocument?.FileName,
                    Status = siteUpdateForm.Status
                };

                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<Guid>> CreateSiteUpdateFormAsync(Guid userId, string tenantId, CreateSiteUpdateFormRequest request, string userFullName)
        {
            var serviceResponse = new ServiceResponse<Guid>();
            try
            {
                var validationResult = await new CreateSiteUpdateFormRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectManager = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(u => u.Id == request.ProjectManagerId);

                if (projectManager == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var siteUpdateForm = new SiteUpdateForm
                {
                    ProjectId = request.ProjectId,
                    ProjectManagerId = request.ProjectManagerId,
                    Updates = string.Empty,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = userId,
                    Status = request.Status
                };

                await _tenantUow.GetRepository<SiteUpdateForm>().InsertAsync(siteUpdateForm);

                var updateItems = new List<SiteUpdateItem>();

                foreach (var update in request.Updates ?? Enumerable.Empty<CreateSiteUpdateFormUpdate>())
                {
                    var uploadedAttachments = new List<BuildLah.Attachment.Dtos.AttachmentResponse>();

                    foreach (var file in update.Files ?? Enumerable.Empty<Microsoft.AspNetCore.Http.IFormFile>())
                    {
                        if (file == null || file.Length <= 0) continue;

                        var createAttachmentRequest = new BuildLah.Attachment.Dtos.CreateAttachmentRequest
                        {
                            File = file,
                            ReferenceId = siteUpdateForm.Id,
                            Module = Attachment.Models.AttachmentModule.Project,
                            SubModule = Attachment.Models.AttachmentSubModule.ProjectSiteUpdateFile
                        };

                        var uploadResult = await _attachmentService.CreateAttachmentAsync(
                            createAttachmentRequest,
                            tenantId,
                            userId.ToString(),
                            userFullName);
                        if (uploadResult.Result == Commons.Result.Succeeded && uploadResult.Data != null)
                        {
                            uploadedAttachments.Add(uploadResult.Data);
                        }
                    }

                    if (!uploadedAttachments.Any())
                    {
                        _tenantUow.RollbackTransaction();
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVALID_FIELD.ToString()));
                        return serviceResponse;
                    }

                    var pictures = uploadedAttachments
                        .Select(a => new FormAttachment
                        {
                            AttachmentId = a.Id,
                            DisplayUrl = string.Empty,
                            FileName = string.Empty
                        })
                        .ToList();

                    var item = new SiteUpdateItem
                    {
                        Pictures = pictures,
                        Remarks = update.Remarks
                    };

                    updateItems.Add(item);
                }

                if (!updateItems.Any())
                {
                    _tenantUow.RollbackTransaction();
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVALID_FIELD.ToString()));
                    return serviceResponse;
                }

                siteUpdateForm.Updates = System.Text.Json.JsonSerializer.Serialize(updateItems);

                await _tenantUow.GetRepository<SiteUpdateForm>().UpdateAsync(siteUpdateForm);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Site update form created for project '{project.ProjectName}'.",
                    CreatedBy = userId,
                    ModuleId = siteUpdateForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = siteUpdateForm.Id;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteSiteUpdateFormAsync(Guid userId, Guid siteUpdateFormId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var siteUpdateForm = await _tenantUow.GetRepository<SiteUpdateForm>()
                    .Table(true)
                    .Include(su => su.Project)
                    .FirstOrDefaultAsync(su => su.Id == siteUpdateFormId);

                if (siteUpdateForm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_SITE_UPDATE_FORM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var projectName = siteUpdateForm.Project?.ProjectName ?? "Unknown";

                await _tenantUow.GetRepository<SiteUpdateForm>().DeleteAsync(siteUpdateForm);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Site update form deleted for project '{projectName}'.",
                    CreatedBy = userId,
                    ModuleId = siteUpdateForm.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        private List<SiteUpdateItem> ParseSiteUpdates(string updatesJson)
        {
            try
            {
                var parsed = System.Text.Json.JsonSerializer.Deserialize<List<SiteUpdateItem>>(updatesJson, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                return parsed ?? new List<SiteUpdateItem>();
            }
            catch
            {
                return new List<SiteUpdateItem>();
            }
        }

        #region Project Comments
        public async Task<ServiceResponse<List<ProjectCommentListingResponse>>> GetProjectCommentListingAsync(ProjectCommentListingRequest request)
        {
            var serviceResponse = new ServiceResponse<List<ProjectCommentListingResponse>>();
            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var query = _tenantUow.GetRepository<Domains.ProjectComment>()
                    .Table(true)
                    .Include(pc => pc.Mentions)
                    .Where(pc => pc.ProjectId == request.ProjectId);

                query = query.OrderBy(c => c.CreatedAt);

                var totalCount = await query.CountAsync();

                // If Take is 0, return all data (no pagination)
                List<Domains.ProjectComment> comments = await query.ToListAsync();

                // Collect all user IDs (comment authors + mentioned users) for a single query
                var authorUserIds = comments.Select(c => c.CommentedBy).Distinct().ToList();
                var mentionedUserIds = comments
                    .SelectMany(c => c.Mentions)
                    .Select(m => m.MentionedUserId)
                    .Distinct()
                    .ToList();
                var allUserIds = authorUserIds.Union(mentionedUserIds).Distinct().ToList();

                // Query all users once
                var allUsers = new List<BuildLah.Tenant.Domains.TenantUser>();
                if (allUserIds.Any())
                {
                    allUsers = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .Where(u => allUserIds.Contains(u.Id))
                        .ToListAsync();
                }

                var profileAttachmentIds = allUsers
                    .Where(u => u.ProfileAttachmentId.HasValue)
                    .Select(u => u.ProfileAttachmentId.Value)
                    .Distinct()
                    .ToList();

                var attachments = await _tenantUow.GetRepository<Attachment.Domains.Attachment>()
                    .Table(true)
                    .Where(a => profileAttachmentIds.Contains(a.Id))
                    .ToDictionaryAsync(a => a.Id, a => a);

                var profilePictureDict = new Dictionary<Guid, string>();

                foreach (var user in allUsers)
                {
                    if (user.ProfileAttachmentId.HasValue && !profilePictureDict.ContainsKey(user.Id))
                    {
                        if (attachments.TryGetValue(user.ProfileAttachmentId.Value, out var attachment))
                        {
                            var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                _attachmentSettings.ContainerName,
                                attachment.BlobPath,
                                TimeSpan.FromHours(1),
                                attachment.ContentType,
                                null);

                            if (displayResult == SASResult.Successful)
                            {
                                profilePictureDict[user.Id] = displayUri.ToString();
                            }
                        }
                    }
                }

                var response = comments.Select(c => new ProjectCommentListingResponse
                {
                    Id = c.Id,
                    ProjectId = c.ProjectId,
                    CommentedBy = c.CommentedBy,
                    CommentedByName = allUsers.FirstOrDefault(u => u.Id == c.CommentedBy)?.FullName ?? string.Empty,
                    Comment = c.Comment,
                    CreatedAt = c.CreatedAt,
                    ModifiedAt = c.ModifiedAt,
                    MentionedUsers = c.Mentions.Select(m => new Models.MentionedUserInfo
                    {
                        UserId = m.MentionedUserId,
                        UserName = allUsers.FirstOrDefault(u => u.Id == m.MentionedUserId)?.FullName ?? string.Empty,
                        UserProfilePictureUrl = profilePictureDict.ContainsKey(m.MentionedUserId)
                                        ? profilePictureDict[m.MentionedUserId]
                                        : string.Empty
                    }).ToList()
                }).ToList();

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> AddProjectCommentAsync(Guid userId, AddProjectCommentRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new Validators.AddProjectCommentRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Verify mentioned users exist if provided
                if (request.MentionedUserIds != null && request.MentionedUserIds.Any())
                {
                    var mentionedUserIds = request.MentionedUserIds.Distinct().ToList();
                    var existingUsers = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .Where(u => mentionedUserIds.Contains(u.Id) && !u.IsDeleted)
                        .Select(u => u.Id)
                        .ToListAsync();

                    var invalidUserIds = mentionedUserIds.Except(existingUsers).ToList();
                    if (invalidUserIds.Any())
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                var comment = new Domains.ProjectComment
                {
                    ProjectId = request.ProjectId,
                    CommentedBy = userId,
                    Comment = request.Comment,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<Domains.ProjectComment>().InsertAsync(comment);

                // Save mentions if provided
                if (request.MentionedUserIds != null && request.MentionedUserIds.Any())
                {
                    var mentionedUserIds = request.MentionedUserIds.Distinct().ToList();
                    var mentions = mentionedUserIds.Select(mentionedUserId => new Domains.ProjectCommentMentions
                    {
                        ProjectCommentId = comment.Id,
                        MentionedUserId = mentionedUserId
                    }).ToList();

                    await _tenantUow.GetRepository<Domains.ProjectCommentMentions>().InsertAsync(mentions);

                    // Create notifications for mentioned users who are project handlers
                    var commenter = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .FirstOrDefaultAsync(u => u.Id == userId);

                    if (commenter != null)
                    {
                        var projectHandlerIds = await GetProjectHandlerIdsAsync(request.ProjectId);

                        await _notificationService.CreateCommentMentionNotificationsAsync(
                            request.ProjectId,
                            comment.Id,
                            mentionedUserIds,
                            projectHandlerIds,
                            userId,
                            commenter.FullName,
                            project.ProjectName);
                    }
                }

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Project comment added successfully.",
                    CreatedBy = userId,
                    ModuleId = comment.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }
        #endregion

        #region Project Attachment Comments
        public async Task<ServiceResponse<PagedList<ProjectAttachmentCommentListingResponse>>> GetProjectAttachmentCommentListingAsync(ProjectAttachmentCommentListingRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ProjectAttachmentCommentListingResponse>>();
            try
            {
                // Verify attachment exists by querying from database
                var attachmentExists = await _tenantUow.GetRepository<BuildLah.Attachment.Domains.Attachment>()
                    .Table(true)
                    .AnyAsync(a => a.Id == request.AttachmentId);

                if (!attachmentExists)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Query comments directly from database
                var query = _tenantUow.GetRepository<BuildLah.Attachment.Domains.AttachmentComment>()
                    .Table(true)
                    .Include(ac => ac.AttachmentCommentMentions)
                    .Where(ac => ac.AttachmentId == request.AttachmentId);

                if (request.CreatedFrom.HasValue)
                {
                    query = query.Where(ac => ac.CreatedAt >= request.CreatedFrom.Value);
                }

                if (request.CreatedTo.HasValue)
                {
                    query = query.Where(ac => ac.CreatedAt <= request.CreatedTo.Value);
                }

                if (!string.IsNullOrEmpty(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(ac => ac.Comment.ToLower().Contains(keywords));
                }

                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var totalCount = await query.CountAsync();

                // If Take is 0, return all data (no pagination)
                List<BuildLah.Attachment.Domains.AttachmentComment> comments;
                if (request.Take == 0 && request.Skip == 0)
                {
                    comments = await query.ToListAsync();
                }
                else
                {
                    comments = await query.Skip(request.Skip).Take(request.Take).ToListAsync();
                }

                // Get user names for commenters
                var userIds = comments.Select(c => c.CommentedBy).Distinct().ToList();
                
                // Get user IDs for mentioned users from the loaded mentions
                var mentionedUserIds = comments
                    .SelectMany(c => c.AttachmentCommentMentions)
                    .Select(m => m.MentionedUserId)
                    .Distinct()
                    .ToList();
                var allUserIds = userIds.Union(mentionedUserIds).Distinct().ToList();

                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => allUserIds.Contains(u.Id))
                    .ToListAsync();

                var profileAttachmentIds = users
                    .Where(f => f.ProfileAttachmentId.HasValue)
                    .Select(f => f.ProfileAttachmentId.Value)
                    .Distinct()
                    .ToList();

                var attachments = await _tenantUow.GetRepository<Attachment.Domains.Attachment>()
                    .Table(true)
                    .Where(a => profileAttachmentIds.Contains(a.Id))
                    .ToDictionaryAsync(a => a.Id, a => a);

                var profilePictureDict = new Dictionary<Guid, string>();

                foreach (var user in users)
                {
                    if (user.ProfileAttachmentId.HasValue && !profilePictureDict.ContainsKey(user.Id))
                    {
                        if (attachments.TryGetValue(user.ProfileAttachmentId.Value, out var attachment))
                        {
                            var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                _attachmentSettings.ContainerName,
                                attachment.BlobPath,
                                TimeSpan.FromHours(1),
                                attachment.ContentType,
                                null);
                            if (displayResult == SASResult.Successful)
                            {
                                profilePictureDict[user.Id] = displayUri.ToString();
                            }
                        }
                    }
                }

                var response = comments.Select(c =>
                {
                    var mentionedUsers = c.AttachmentCommentMentions.Select(m => new Models.MentionedUserResponse
                    {
                        UserId = m.MentionedUserId,
                        UserName = users.FirstOrDefault(u => u.Id == m.MentionedUserId)?.FullName ?? string.Empty,
                        UserProfilePictureUrl = profilePictureDict.ContainsKey(m.MentionedUserId)
                                        ? profilePictureDict[m.MentionedUserId]
                                        : string.Empty
                    }).ToList();

                    return new ProjectAttachmentCommentListingResponse
                    {
                        Id = c.Id,
                        AttachmentId = c.AttachmentId,
                        CommentedBy = c.CommentedBy,
                        CommentedByName = users.FirstOrDefault(u => u.Id == c.CommentedBy)?.FullName ?? string.Empty,
                        CommentedByProfilePictureUrl = profilePictureDict.ContainsKey(c.CommentedBy)
                                        ? profilePictureDict[c.CommentedBy]
                                        : string.Empty,
                        Comment = c.Comment,
                        CreatedAt = c.CreatedAt,
                        MentionedUsers = mentionedUsers
                    };
                }).ToList();

                var pagedResponse = new PagedList<ProjectAttachmentCommentListingResponse>(response, totalCount, request.Skip, request.Take);
                serviceResponse.Data = pagedResponse;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> AddProjectAttachmentCommentAsync(Guid userId, AddProjectAttachmentCommentRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new Dtos.Validators.AddProjectAttachmentCommentRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify attachment exists by querying from database
                var attachmentExists = await _tenantUow.GetRepository<BuildLah.Attachment.Domains.Attachment>()
                    .Table(true)
                    .AnyAsync(a => a.Id == request.AttachmentId);

                if (!attachmentExists)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var comment = new BuildLah.Attachment.Domains.AttachmentComment
                {
                    AttachmentId = request.AttachmentId,
                    CommentedBy = userId,
                    Comment = request.Comment,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<BuildLah.Attachment.Domains.AttachmentComment>().InsertAsync(comment);

                // Add mentions if any
                if (request.MentionedUserIds != null && request.MentionedUserIds.Any())
                {
                    // Remove duplicates
                    var uniqueMentionedUserIds = request.MentionedUserIds.Distinct().ToList();

                    foreach (var mentionedUserId in uniqueMentionedUserIds)
                    {
                        var mention = new BuildLah.Attachment.Domains.AttachmentCommentMention
                        {
                            AttachmentCommentId = comment.Id,
                            MentionedUserId = mentionedUserId
                        };
                        await _tenantUow.GetRepository<BuildLah.Attachment.Domains.AttachmentCommentMention>().InsertAsync(mention);
                    }

                    // Get attachment details to find project
                    var attachment = await _tenantUow.GetRepository<BuildLah.Attachment.Domains.Attachment>()
                        .Table(true)
                        .FirstOrDefaultAsync(a => a.Id == request.AttachmentId);

                    if (attachment != null && attachment.Module == BuildLah.Attachment.Models.AttachmentModule.Project)
                    {
                        var project = await _tenantUow.GetRepository<Domains.Project>()
                            .Table(true)
                            .FirstOrDefaultAsync(p => p.Id == attachment.ReferenceId);

                        if (project != null)
                        {
                            var commenter = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                                .Table(true)
                                .FirstOrDefaultAsync(u => u.Id == userId);

                            if (commenter != null)
                            {
                                var projectHandlerIds = await GetProjectHandlerIdsAsync(project.Id);

                                await _notificationService.CreateAttachmentCommentMentionNotificationsAsync(
                                    project.Id,
                                    attachment.Id,
                                    comment.Id,
                                    uniqueMentionedUserIds,
                                    projectHandlerIds,
                                    userId,
                                    commenter.FullName,
                                    project.ProjectName);
                            }
                        }
                    }
                }

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }
        #endregion

        #region Project Task Board
        public async Task<ServiceResponse<bool>> CreateProjectTaskBoardAsync(Guid userId, CreateProjectTaskBoardRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new Validators.CreateProjectTaskBoardRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Create empty task board
                var taskBoard = new Domains.ProjectTaskBoard
                {
                    ProjectId = request.ProjectId,
                    TaskBoardName = request.TaskBoardName,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<Domains.ProjectTaskBoard>().InsertAsync(taskBoard);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Project task board '{taskBoard.TaskBoardName}' created successfully.",
                    CreatedBy = userId,
                    ModuleId = taskBoard.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<ProjectTaskBoardResponse>>> GetAllProjectTaskBoardsAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<List<ProjectTaskBoardResponse>>();
            try
            {
                // Verify project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var taskBoards = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                    .Table(true)
                    .Include(tb => tb.TaskBoardItems)
                        .ThenInclude(item => item.Assignees)
                    .Where(tb => tb.ProjectId == projectId)
                    .OrderBy(tb => tb.CreatedAt)
                    .ToListAsync();

                // Get all assignee user IDs from the junction table
                var assigneeUserIds = taskBoards
                    .SelectMany(tb => tb.TaskBoardItems)
                    .SelectMany(item => item.Assignees)
                    .Select(a => a.AssigneeUserId)
                    .Distinct()
                    .ToList();

                // Get user names
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => assigneeUserIds.Contains(u.Id))
                    .ToListAsync();

                var profileAttachmentIds = users
                    .Where(f => f.ProfileAttachmentId.HasValue)
                    .Select(f => f.ProfileAttachmentId.Value)
                    .Distinct()
                    .ToList();

                var attachments = await _tenantUow.GetRepository<Attachment.Domains.Attachment>()
                    .Table(true)
                    .Where(a => profileAttachmentIds.Contains(a.Id))
                    .ToDictionaryAsync(a => a.Id, a => a);

                var profilePictureDict = new Dictionary<Guid, string>();

                foreach (var user in users)
                {
                    if (user.ProfileAttachmentId.HasValue && !profilePictureDict.ContainsKey(user.Id))
                    {
                        if (attachments.TryGetValue(user.ProfileAttachmentId.Value, out var attachment))
                        {
                            var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                _attachmentSettings.ContainerName,
                                attachment.BlobPath,
                                TimeSpan.FromHours(1),
                                attachment.ContentType,
                                null);
                            if (displayResult == SASResult.Successful)
                            {
                                profilePictureDict[user.Id] = displayUri.ToString();
                            }
                        }
                    }
                }

                var response = new List<ProjectTaskBoardResponse>();

                foreach (var taskBoard in taskBoards)
                {
                    var taskBoardItems = taskBoard.TaskBoardItems
                        .OrderBy(item => item.DisplayOrder)
                        .Select(item => new ProjectTaskBoardItemResponse
                        {
                            Id = item.Id,
                            TaskBoardId = item.TaskBoardId,
                            IsHeader = item.IsHeader,
                            HeaderText = item.HeaderText,
                            TaskName = item.TaskName,
                            IsDone = item.IsDone,
                            DueDateTime = item.DueDateTime,
                            Assignees = item.Assignees
                                .Select(a => new ProjectTaskBoardItemAssigneeResponse
                                {
                                    UserId = a.AssigneeUserId,
                                    UserName = users.FirstOrDefault(u => u.Id == a.AssigneeUserId)?.FullName ?? string.Empty,
                                    UserProfilePictureUrl = profilePictureDict.ContainsKey(a.AssigneeUserId)
                                        ? profilePictureDict[a.AssigneeUserId]
                                        : string.Empty
                                })
                                .ToList(),
                            DisplayOrder = item.DisplayOrder,
                            CreatedAt = item.CreatedAt,
                            ModifiedAt = item.ModifiedAt
                        })
                        .ToList();

                    response.Add(new ProjectTaskBoardResponse
                    {
                        Id = taskBoard.Id,
                        ProjectId = taskBoard.ProjectId,
                        TaskBoardName = taskBoard.TaskBoardName,
                        TaskBoardItems = taskBoardItems,
                        CreatedAt = taskBoard.CreatedAt,
                        ModifiedAt = taskBoard.ModifiedAt
                    });
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteProjectTaskBoardAsync(Guid userId, Guid taskBoardId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var taskBoard = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                    .Table(false)
                    .FirstOrDefaultAsync(tb => tb.Id == taskBoardId);

                if (taskBoard == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<Domains.ProjectTaskBoard>().DeleteAsync(taskBoard);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Project task board '{taskBoard.TaskBoardName}' deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = taskBoard.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> AddProjectTaskBoardItemAsync(Guid userId, CreateProjectTaskBoardItemRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new Validators.CreateProjectTaskBoardItemRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify task board exists
                var taskBoard = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                    .Table(true)
                    .FirstOrDefaultAsync(tb => tb.Id == request.TaskBoardId);

                if (taskBoard == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Verify assignees exist if provided (only for tasks, not headers)
                if (request.AssigneeUserIds != null && request.AssigneeUserIds.Any() && !request.IsHeader)
                {
                    var assignees = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .Where(u => request.AssigneeUserIds.Contains(u.Id))
                        .ToListAsync();

                    if (assignees.Count != request.AssigneeUserIds.Count)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                // Create task board item
                var taskBoardItem = new Domains.ProjectTaskBoardItem
                {
                    TaskBoardId = request.TaskBoardId,
                    IsHeader = request.IsHeader,
                    DisplayOrder = request.DisplayOrder,
                    CreatedAt = DateTime.UtcNow
                };

                // Set header-related fields only if it's a header
                if (request.IsHeader)
                {
                    taskBoardItem.HeaderText = request.HeaderText;
                }
                // Set task-related fields only if it's a task
                else
                {
                    taskBoardItem.TaskName = request.TaskName;
                    taskBoardItem.IsDone = request.IsDone;
                    taskBoardItem.DueDateTime = request.DueDateTime;
                }

                await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>().InsertAsync(taskBoardItem);

                // Add assignees if provided (only for tasks, not headers)
                if (request.AssigneeUserIds != null && request.AssigneeUserIds.Any() && !request.IsHeader)
                {
                    var assignees = request.AssigneeUserIds.Select(assigneeUserId => new Domains.ProjectTaskBoardItemAssignee
                    {
                        ProjectTaskBoardItemId = taskBoardItem.Id,
                        AssigneeUserId = assigneeUserId
                    }).ToList();

                    await _tenantUow.GetRepository<Domains.ProjectTaskBoardItemAssignee>().InsertAsync(assignees);

                    // Create notifications for assigned users who are project handlers
                    var project = await _tenantUow.GetRepository<Domains.Project>()
                        .Table(true)
                        .FirstOrDefaultAsync(p => p.Id == taskBoard.ProjectId);

                    if (project != null)
                    {
                        var assigner = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                            .Table(true)
                            .FirstOrDefaultAsync(u => u.Id == userId);

                        if (assigner != null)
                        {
                            var projectHandlerIds = await GetProjectHandlerIdsAsync(project.Id);

                            await _notificationService.CreateTaskAssignmentNotificationsAsync(
                                project.Id,
                                taskBoardItem.Id,
                                request.TaskName ?? string.Empty,
                                request.AssigneeUserIds.ToList(),
                                projectHandlerIds,
                                userId,
                                assigner.FullName,
                                project.ProjectName);
                        }
                    }
                }

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = request.IsHeader
                        ? $"Task board header '{request.HeaderText}' added successfully."
                        : $"Task board item '{request.TaskName}' added successfully.",
                    CreatedBy = userId,
                    ModuleId = taskBoardItem.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> UpdateProjectTaskBoardItemAsync(Guid userId, Guid taskBoardItemId, CreateProjectTaskBoardItemRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new Validators.CreateProjectTaskBoardItemRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify task board item exists
                var taskBoardItem = await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>()
                    .Table(false)
                    .FirstOrDefaultAsync(tbi => tbi.Id == taskBoardItemId);

                if (taskBoardItem == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_ITEM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Verify task board exists and matches
                if (taskBoardItem.TaskBoardId != request.TaskBoardId)
                {
                    var taskBoard = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                        .Table(true)
                        .FirstOrDefaultAsync(tb => tb.Id == request.TaskBoardId);

                    if (taskBoard == null)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                // Verify assignees exist if provided (only for tasks, not headers)
                if (request.AssigneeUserIds != null && request.AssigneeUserIds.Any() && !request.IsHeader)
                {
                    var assignees = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                        .Table(true)
                        .Where(u => request.AssigneeUserIds.Contains(u.Id))
                        .ToListAsync();

                    if (assignees.Count != request.AssigneeUserIds.Count)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                // Update task board item
                taskBoardItem.TaskBoardId = request.TaskBoardId;
                taskBoardItem.IsHeader = request.IsHeader;
                taskBoardItem.DisplayOrder = request.DisplayOrder;
                taskBoardItem.ModifiedAt = DateTime.UtcNow;

                // Update header-related fields only if it's a header
                if (request.IsHeader)
                {
                    taskBoardItem.HeaderText = request.HeaderText;
                    // Clear task-related fields when converting to header
                    taskBoardItem.TaskName = null;
                    taskBoardItem.IsDone = false;
                    taskBoardItem.DueDateTime = null;
                }
                // Update task-related fields only if it's a task
                else
                {
                    taskBoardItem.TaskName = request.TaskName;
                    taskBoardItem.IsDone = request.IsDone;
                    taskBoardItem.DueDateTime = request.DueDateTime;
                    // Clear header-related fields when converting to task
                    taskBoardItem.HeaderText = null;
                }

                await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>().UpdateAsync(taskBoardItem);

                // Update assignees (only for tasks, not headers)
                if (!request.IsHeader)
                {
                    // Get existing assignees
                    var existingAssignees = await _tenantUow.GetRepository<Domains.ProjectTaskBoardItemAssignee>()
                        .Table(false)
                        .Where(a => a.ProjectTaskBoardItemId == taskBoardItem.Id)
                        .ToListAsync();

                    var existingAssigneeIds = existingAssignees.Select(a => a.AssigneeUserId).ToList();

                    // Remove existing assignees
                    if (existingAssignees.Any())
                    {
                        await _tenantUow.GetRepository<Domains.ProjectTaskBoardItemAssignee>().DeleteAsync(existingAssignees);
                    }

                    // Add new assignees if provided
                    if (request.AssigneeUserIds != null && request.AssigneeUserIds.Any())
                    {
                        var newAssignees = request.AssigneeUserIds.Select(assigneeUserId => new Domains.ProjectTaskBoardItemAssignee
                        {
                            ProjectTaskBoardItemId = taskBoardItem.Id,
                            AssigneeUserId = assigneeUserId
                        }).ToList();

                        await _tenantUow.GetRepository<Domains.ProjectTaskBoardItemAssignee>().InsertAsync(newAssignees);

                        // Notify only newly added assignees (not existing ones)
                        var newlyAddedAssigneeIds = request.AssigneeUserIds
                            .Where(id => !existingAssigneeIds.Contains(id))
                            .ToList();

                        if (newlyAddedAssigneeIds.Any())
                        {
                            var taskBoard = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                                .Table(true)
                                .FirstOrDefaultAsync(tb => tb.Id == taskBoardItem.TaskBoardId);

                            if (taskBoard != null)
                            {
                                var project = await _tenantUow.GetRepository<Domains.Project>()
                                    .Table(true)
                                    .FirstOrDefaultAsync(p => p.Id == taskBoard.ProjectId);

                                if (project != null)
                                {
                                    var assigner = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                                        .Table(true)
                                        .FirstOrDefaultAsync(u => u.Id == userId);

                                    if (assigner != null)
                                    {
                                        var projectHandlerIds = await GetProjectHandlerIdsAsync(project.Id);

                                        await _notificationService.CreateTaskAssignmentNotificationsAsync(
                                            project.Id,
                                            taskBoardItem.Id,
                                            request.TaskName ?? string.Empty,
                                            newlyAddedAssigneeIds,
                                            projectHandlerIds,
                                            userId,
                                            assigner.FullName,
                                            project.ProjectName);
                                    }
                                }
                            }
                        }
                    }
                }
                else
                {
                    // If converting to header, remove all assignees
                    var existingAssignees = await _tenantUow.GetRepository<Domains.ProjectTaskBoardItemAssignee>()
                        .Table(false)
                        .Where(a => a.ProjectTaskBoardItemId == taskBoardItem.Id)
                        .ToListAsync();

                    if (existingAssignees.Any())
                    {
                        await _tenantUow.GetRepository<Domains.ProjectTaskBoardItemAssignee>().DeleteAsync(existingAssignees);
                    }
                }

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = request.IsHeader
                        ? $"Task board header '{request.HeaderText}' updated successfully."
                        : $"Task board item '{request.TaskName}' updated successfully.",
                    CreatedBy = userId,
                    ModuleId = taskBoardItem.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteProjectTaskBoardItemAsync(Guid userId, Guid taskBoardItemId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var taskBoardItem = await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>()
                    .Table(false)
                    .FirstOrDefaultAsync(tbi => tbi.Id == taskBoardItemId);

                if (taskBoardItem == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_ITEM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>().DeleteAsync(taskBoardItem);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = taskBoardItem.IsHeader
                        ? $"Task board header '{taskBoardItem.HeaderText}' deleted successfully."
                        : $"Task board item '{taskBoardItem.TaskName}' deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = taskBoardItem.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> RearrangeProjectTaskBoardItemsAsync(Guid userId, RearrangeProjectTaskBoardItemsRequest request)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                var validationResult = await new Validators.RearrangeProjectTaskBoardItemsRequestValidator().ValidateAsync(request);
                if (validationResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                    return serviceResponse;
                }

                // Verify task board exists
                var taskBoard = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                    .Table(true)
                    .FirstOrDefaultAsync(tb => tb.Id == request.TaskBoardId);

                if (taskBoard == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get all task board item IDs from the request
                var itemIds = request.Items.Select(i => i.TaskBoardItemId).ToList();

                // Verify all task board items exist and belong to the same task board
                var taskBoardItems = await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>()
                    .Table(false)
                    .Where(tbi => itemIds.Contains(tbi.Id))
                    .ToListAsync();

                if (taskBoardItems.Count != itemIds.Count)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_ITEM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Verify all items belong to the same task board
                if (taskBoardItems.Any(tbi => tbi.TaskBoardId != request.TaskBoardId))
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVALID_FIELD.ToString()));
                    return serviceResponse;
                }

                // Update display orders
                foreach (var item in request.Items)
                {
                    var taskBoardItem = taskBoardItems.FirstOrDefault(tbi => tbi.Id == item.TaskBoardItemId);
                    if (taskBoardItem != null)
                    {
                        taskBoardItem.DisplayOrder = item.DisplayOrder;
                        taskBoardItem.ModifiedAt = DateTime.UtcNow;
                        await _tenantUow.GetRepository<Domains.ProjectTaskBoardItem>().UpdateAsync(taskBoardItem);
                    }
                }

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Task board items rearranged successfully. {request.Items.Count} item(s) reordered.",
                    CreatedBy = userId,
                    ModuleId = request.TaskBoardId.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }
        
        public async Task<ServiceResponse<bool>> RenameProjectTaskBoardAsync(Guid userId, Guid taskBoardId, string name)
        {
            var serviceResponse = new ServiceResponse<bool>();
            try
            {
                if (taskBoardId == Guid.Empty)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                    return serviceResponse;
                }

                if (string.IsNullOrWhiteSpace(name))
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NAME_REQUIRED.ToString()));
                    return serviceResponse;
                }

                if (name.Length > 255)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NAME_TOO_LONG.ToString()));
                    return serviceResponse;
                }

                var taskBoard = await _tenantUow.GetRepository<Domains.ProjectTaskBoard>()
                    .Table(false)
                    .Include(tb => tb.Project)
                    .FirstOrDefaultAsync(tb => tb.Id == taskBoardId);

                if (taskBoard == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_TASK_BOARD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                taskBoard.TaskBoardName = name;
                taskBoard.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Domains.ProjectTaskBoard>().UpdateAsync(taskBoard);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Project,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Project task board renamed to '{name}'.",
                    CreatedBy = userId,
                    ModuleId = taskBoard.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Project
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }
        #endregion

        #region Helper Methods
        private async Task<ServiceResponse<List<FormAttachment>>> UploadDefectChecklistAttachmentsAsync(
            Guid projectId,
            List<Microsoft.AspNetCore.Http.IFormFile> files,
            Guid userId,
            string tenantId,
            string userFullName)
        {
            var response = new ServiceResponse<List<FormAttachment>>
            {
                Data = new List<FormAttachment>()
            };

            if (files == null || !files.Any())
            {
                return response;
            }

            foreach (var file in files)
            {
                if (file == null)
                {
                    response.AddError(_errorMessage.BadRequest(ErrorCode.ERR_FILE_REQ.ToString()));
                    return response;
                }

                var createRequest = new CreateAttachmentRequest
                {
                    File = file,
                    ReferenceId = projectId,
                    Module = AttachmentModule.Project,
                    SubModule = AttachmentSubModule.ProjectDocument,
                    ContentCategory = file.IsImage()
                        ? ContentCategoryType.Photos.ToString()
                        : ContentCategoryType.Documents.ToString()
                };

                var uploadResult = await _attachmentService.CreateAttachmentAsync(
                    createRequest,
                    tenantId,
                    userId.ToString(),
                    userFullName);
                if (uploadResult.Result != Result.Succeeded || uploadResult.Data == null)
                {
                    response.AddError(_errorMessage.BadRequest(ErrorCode.ERR_UPLOAD_FILE_FAILED.ToString()));
                    return response;
                }

                response.Data.Add(new FormAttachment
                {
                    AttachmentId = uploadResult.Data.Id,
                    DisplayUrl = uploadResult.Data.DisplayUrl ?? string.Empty,
                    FileName = uploadResult.Data.FileName ?? string.Empty
                });
            }

            return response;
        }

        private async Task<FormAttachment?> RefreshFormAttachmentAsync<T>(Guid attachmentId, ServiceResponse<T> serviceResponse)
        {
            try
            {
                var attachmentResponse = await _attachmentService.GetAttachmentByIdAsync(attachmentId);
                if (attachmentResponse.Result == Result.Succeeded && attachmentResponse.Data != null)
                {
                    return new FormAttachment
                    {
                        AttachmentId = attachmentResponse.Data.Id,
                        DisplayUrl = attachmentResponse.Data.DisplayUrl ?? string.Empty,
                        FileName = attachmentResponse.Data.FileName ?? string.Empty
                    };
                }
                else if (attachmentResponse.Result == Result.Failed)
                {
                    if (attachmentResponse.Error != null)
                    {
                        serviceResponse.AddError(attachmentResponse.Error);
                    }
                }
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
            }
            return null;
        }

        private async Task<BuildLah.Attachment.Dtos.AttachmentResponse?> GetDocumentAttachmentAsync<T>(Guid? attachmentId, ServiceResponse<T> serviceResponse)
        {
            if (!attachmentId.HasValue)
            {
                return null;
            }

            try
            {
                var attachmentResponse = await _attachmentService.GetAttachmentByIdAsync(attachmentId.Value);
                if (attachmentResponse.Result == Result.Succeeded && attachmentResponse.Data != null)
                {
                    return attachmentResponse.Data;
                }
                else if (attachmentResponse.Result == Result.Failed && attachmentResponse.Error != null)
                {
                    serviceResponse.AddError(attachmentResponse.Error);
                }
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
            }

            return null;
        }

        private async Task<bool> CanCreateInvoiceAsync(Guid projectId, decimal projectAmount)
        {
            // Get project with ProjectPaymentTerm snapshot
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .Include(p => p.ProjectPaymentTerm)
                    .ThenInclude(pt => pt.Stages)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null || project.ProjectPaymentTerm == null)
                return false;

            // Get all stages from the ProjectPaymentTerm snapshot
            var allStages = project.ProjectPaymentTerm.Stages
                .OrderBy(s => s.StageNumber)
                .ToList();

            if (!allStages.Any())
                return false;

            // Get all non-draft/non-voided invoices for this project
            var allInvoices = await _tenantUow.GetRepository<ClientInvoice>()
                .Table(true)
                .Where(i => i.ProjectId == projectId &&
                           i.Status != InvoiceStatus.Voided &&
                           i.Status != InvoiceStatus.Draft)
                .ToListAsync();

            // Check for incomplete invoices (outstanding amount > 0)
            var hasIncompleteInvoices = allInvoices.Any(i => i.OutstandingAmount > 0);
            if (hasIncompleteInvoices)
                return false;

            // Get current stage number (highest stage with DueDate set in timeline)
            var currentStageNumber = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                .Table(true)
                .Include(pt => pt.ProjectPaymentTermStage)
                .Where(pt => pt.ProjectId == projectId && pt.DueDate.HasValue)
                .Select(pt => (int?)pt.ProjectPaymentTermStage.StageNumber)
                .MaxAsync();

            // If no stages have been reached yet, cannot create invoice
            if (!currentStageNumber.HasValue)
                return false;

            // Check if any reached stage has unpaid amount
            foreach (var stage in allStages)
            {
                var stageInvoices = allInvoices.Where(i => i.ProjectPaymentTermStageId == stage.Id).ToList();
                var totalStageAmount = Math.Round(projectAmount * stage.Percentage / 100, 2);
                var totalPaidAmount = stageInvoices.Sum(i => i.AmountReceived);

                // Check if stage has been reached (stage number <= current stage number)
                bool stageReached = stage.StageNumber <= currentStageNumber.Value;

                // If stage is reached and not fully paid, can create invoice
                if (stageReached && totalPaidAmount < totalStageAmount)
                {
                    return true;
                }
            }

            // All reached stages are fully paid - cannot create more invoices
            return false;
        }

        /// <summary>
        /// Updates the status of a payment stage based on current state
        /// </summary>
        public async Task UpdatePaymentStageStatusAsync(Guid projectPaymentTermStageId)
        {
            var stage = await _tenantUow.GetRepository<ProjectPaymentTermStage>()
                .Table(false)
                .Include(s => s.ProjectPaymentTerm)
                .FirstOrDefaultAsync(s => s.Id == projectPaymentTermStageId);

            if (stage == null) return;

            // Get payment timeline for this stage
            var paymentTimeline = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                .Table(false)
                .FirstOrDefaultAsync(pt => pt.ProjectPaymentTermStageId == projectPaymentTermStageId);

            // Calculate status based on user logic
            PaymentStageStatus newStatus;

            if (paymentTimeline?.DueDate == null)
            {
                newStatus = PaymentStageStatus.NotDue;
            }
            else
            {
                // Get total payment received for this stage
                var totalPaymentReceived = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Where(i => i.ProjectPaymentTermStageId == projectPaymentTermStageId)
                    .SumAsync(i => i.AmountReceived);

                // Get project to calculate stage amount
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == stage.ProjectPaymentTerm.ProjectId);

                var stageAmount = project.Amount * stage.Percentage / 100;

                if (totalPaymentReceived >= stageAmount)
                {
                    newStatus = PaymentStageStatus.Paid;
                }
                else if (totalPaymentReceived > 0)
                {
                    newStatus = PaymentStageStatus.PartiallyPaid;
                }
                else // totalPaymentReceived == 0
                {
                    if (DateTime.UtcNow.Date > paymentTimeline.DueDate.Value.Date)
                    {
                        newStatus = PaymentStageStatus.Overdue;
                    }
                    else
                    {
                        newStatus = PaymentStageStatus.Due;
                    }
                }
            }

            // Update both ProjectPaymentTermStage and ProjectPaymentTimeline
            stage.Status = newStatus;
            await _tenantUow.GetRepository<ProjectPaymentTermStage>().UpdateAsync(stage);

            if (paymentTimeline != null)
            {
                // Sync to ProjectPaymentTimeline (projection)
                paymentTimeline.Status = (ProjectPaymentTimelineStatus)newStatus;
                await _tenantUow.GetRepository<ProjectPaymentTimeline>().UpdateAsync(paymentTimeline);
            }
        }

        /// <summary>
        /// Helper method to get project handler IDs for a given project
        /// </summary>
        private async Task<List<Guid>> GetProjectHandlerIdsAsync(Guid projectId)
        {
            return await _tenantUow.GetRepository<ProjectHandler>()
                .Table(true)
                .Where(ph => ph.ProjectId == projectId)
                .Select(ph => ph.UserId)
                .Distinct()
                .ToListAsync();
        }
        #endregion
    }
}