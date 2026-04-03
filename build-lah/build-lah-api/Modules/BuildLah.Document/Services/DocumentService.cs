using AutoMapper;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using BuildLah.Attachment.Services;
using BuildLah.Commons;
using BuildLah.Data.Core;
using BuildLah.Document.Models;
using BuildLah.Document.Services.Generators;
using BuildLah.Payment.Services;
using BuildLah.Project.Services;
using BuildLah.StorageServices.Services;
using BuildLah.Tenant.Services;
using DinkToPdf;
using DinkToPdf.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace BuildLah.Document.Services
{
    public class DocumentService : IDocumentService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessages;
        private readonly IMapper _mapper;
        private readonly DocumentSettings _settings;
        private readonly IStorageService _storageService;
        private readonly IPaymentService _paymentService;
        private readonly IProjectService _projectService;
        private readonly IAttachmentService _attachmentService;
        private readonly ITenantService _tenantService;
        private readonly IHostEnvironment _hostEnvironment;

        public DocumentService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessages,
            IMapper mapper,
            IOptionsMonitor<DocumentSettings> settings,
            IStorageService storageService,
            IPaymentService paymentService,
            IProjectService projectService,
            IAttachmentService attachmentService,
            ITenantService tenantService,
            IHostEnvironment hostEnvironment)
        {
            _tenantUow = tenantUow;
            _errorMessages = errorMessages;
            _mapper = mapper;
            _settings = settings.CurrentValue;
            _storageService = storageService;
            _paymentService = paymentService;
            _projectService = projectService;
            _attachmentService = attachmentService;
            _tenantService = tenantService;
            _hostEnvironment = hostEnvironment;
        }

        public async Task<ServiceResponse<byte[]>> GenerateSoaPdfAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                // Get SOA data from PaymentService
                var soaResult = await _paymentService.GetStatementOfAccountAsync(projectId);

                if (soaResult.Result != Result.Succeeded || soaResult.Data == null)
                {
                    serviceResponse.AddError(soaResult.Error ?? _errorMessages.BadRequest("Failed to retrieve SOA data"));
                    return serviceResponse;
                }

                // Generate PDF using SoaPdfGenerator
                var soaGenerator = new SoaPdfGenerator();
                var pdfBytes = soaGenerator.Generate(soaResult.Data);

                // Optional: Store in blob storage if enabled
                if (_settings.EnableDocumentStorage)
                {
                    var fileName = $"SOA_{soaResult.Data.ProjectCode}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";
                    var blobPath = $"{_settings.DocumentBasePath}/SOA/{fileName}";

                    using (var stream = new System.IO.MemoryStream(pdfBytes))
                    {
                        await _storageService.UploadContentBlobAsync(
                            _settings.StorageContainerName,
                            blobPath,
                            stream,
                            "application/pdf");
                    }
                }

                serviceResponse.Data = pdfBytes;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> GenerateHandoverFormPdfAsync(Guid handoverFormId, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var handoverFormResult = await _projectService.GetHandoverFormByIdAsync(handoverFormId);
                if (handoverFormResult.Result != Result.Succeeded || handoverFormResult.Data == null)
                {
                    serviceResponse.AddError(handoverFormResult.Error ?? _errorMessages.BadRequest("Handover form not found."));
                    return serviceResponse;
                }

                var handoverForm = handoverFormResult.Data;
                var companyResult = await _tenantService.GetCompanyProfileAsync();
                if (companyResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(companyResult.Error ?? _errorMessages.BadRequest("Company profile not found."));
                    return serviceResponse;
                }

                var consultantResult = await _tenantService.GetUserProfileByIdAsync(handoverForm.ConsultantUserId.ToString());
                if (consultantResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(consultantResult.Error ?? _errorMessages.BadRequest("Consultant not found."));
                    return serviceResponse;
                }

                var model = new HandoverFormTemplateModel
                {
                    CompanyName = companyResult.Data?.CompanyName ?? string.Empty,
                    RegisterNo = companyResult.Data?.CompanyRegistrationNumber ?? string.Empty,
                    CompanyAddress = companyResult.Data?.CompanyAddress ?? string.Empty,
                    LogoUrl = companyResult.Data?.LogoUrl ?? string.Empty,
                    ClientName = handoverForm.ClientName ?? string.Empty,
                    ContactName = handoverForm.ContactName ?? string.Empty,
                    Address = handoverForm.ContactAddress ?? string.Empty,
                    Date = handoverForm.CreatedAt,
                    ProjectCode = handoverForm.ProjectCode ?? string.Empty,
                    Consultant = consultantResult.Data?.FullName ?? string.Empty,
                    RequiredWorkingDays = handoverForm.RequiredWorkingDays
                };

                var repoRoot = GetRepositoryRoot(_hostEnvironment.ContentRootPath);
                var templatePath = Path.Combine(
                    repoRoot,
                    "Modules",
                    "BuildLah.Document",
                    "Templates",
                    "handover-form.html");

                if (!File.Exists(templatePath))
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Handover form template not found."));
                    return serviceResponse;
                }

                var templateContent = await File.ReadAllTextAsync(templatePath, Encoding.UTF8);
                var renderedHtml = ReplaceHandoverTemplatePlaceholders(templateContent, model);
                var pdfBytes = GeneratePdfFromHtml(renderedHtml, templatePath);

                var projectCode = string.IsNullOrWhiteSpace(model.ProjectCode) ? "HandoverForm" : model.ProjectCode;
                var fileName = $"HandoverForm_{SanitizeFileName(projectCode)}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";

                var attachmentResult = await UploadDocumentAttachmentAsync(pdfBytes, fileName, handoverFormId, tenantId, userId, userFullName);
                if (attachmentResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(attachmentResult.Error ?? _errorMessages.BadRequest("Failed to upload handover form."));
                    return serviceResponse;
                }

                var handoverFormEntity = await _tenantUow.GetRepository<BuildLah.Project.Domains.HandoverForm>()
                    .Table(false)
                    .FirstOrDefaultAsync(hf => hf.Id == handoverFormId);

                if (handoverFormEntity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Handover form not found."));
                    return serviceResponse;
                }

                handoverFormEntity.DocumentAttachmentId = attachmentResult.Data;
                await _tenantUow.GetRepository<BuildLah.Project.Domains.HandoverForm>().UpdateAsync(handoverFormEntity);
                await _tenantUow.SaveChangesAsync();

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> GenerateSiteUpdateFormPdfAsync(Guid siteUpdateFormId, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var siteUpdateResult = await _projectService.GetSiteUpdateFormByIdAsync(siteUpdateFormId);
                if (siteUpdateResult.Result != Result.Succeeded || siteUpdateResult.Data == null)
                {
                    serviceResponse.AddError(siteUpdateResult.Error ?? _errorMessages.BadRequest("Site update form not found."));
                    return serviceResponse;
                }

                var siteUpdateForm = siteUpdateResult.Data;
                var project = await _tenantUow.GetRepository<BuildLah.Project.Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == siteUpdateForm.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Project not found."));
                    return serviceResponse;
                }

                var companyResult = await _tenantService.GetCompanyProfileAsync();
                if (companyResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(companyResult.Error ?? _errorMessages.BadRequest("Company profile not found."));
                    return serviceResponse;
                }

                var projectManagerResult = await _tenantService.GetUserProfileByIdAsync(siteUpdateForm.ProjectManagerId.ToString());
                if (projectManagerResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(projectManagerResult.Error ?? _errorMessages.BadRequest("Project manager not found."));
                    return serviceResponse;
                }

                var model = new SiteUpdateFormTemplateModel
                {
                    ProjectName = project.ProjectName ?? string.Empty,
                    ProjectManager = projectManagerResult.Data?.FullName ?? string.Empty,
                    ReportDate = siteUpdateForm.CreatedAt,
                    ReportNo = string.IsNullOrWhiteSpace(project.ProjectCode) ? siteUpdateForm.Id.ToString() : project.ProjectCode,
                    SiteUpdateRows = BuildSiteUpdateRows(siteUpdateForm.ParsedUpdates),
                    CompanyName = companyResult.Data?.CompanyName ?? string.Empty
                };

                var repoRoot = GetRepositoryRoot(_hostEnvironment.ContentRootPath);
                var templatePath = Path.Combine(
                    repoRoot,
                    "Modules",
                    "BuildLah.Document",
                    "Templates",
                    "site-update-form.html");

                if (!File.Exists(templatePath))
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Site update form template not found."));
                    return serviceResponse;
                }

                var templateContent = await File.ReadAllTextAsync(templatePath, Encoding.UTF8);
                var renderedHtml = ReplaceSiteUpdateTemplatePlaceholders(templateContent, model);
                var pdfBytes = GeneratePdfFromHtml(renderedHtml, templatePath);

                var reportNo = string.IsNullOrWhiteSpace(model.ReportNo) ? "SiteUpdateForm" : model.ReportNo;
                var fileName = $"SiteUpdateForm_{SanitizeFileName(reportNo)}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";
                var attachmentResult = await UploadDocumentAttachmentAsync(pdfBytes, fileName, siteUpdateFormId, tenantId, userId, userFullName);
                if (attachmentResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(attachmentResult.Error ?? _errorMessages.BadRequest("Failed to upload site update form."));
                    return serviceResponse;
                }

                var siteUpdateEntity = await _tenantUow.GetRepository<BuildLah.Project.Domains.SiteUpdateForm>()
                    .Table(false)
                    .FirstOrDefaultAsync(su => su.Id == siteUpdateFormId);

                if (siteUpdateEntity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Site update form not found."));
                    return serviceResponse;
                }

                siteUpdateEntity.DocumentAttachmentId = attachmentResult.Data;
                await _tenantUow.GetRepository<BuildLah.Project.Domains.SiteUpdateForm>().UpdateAsync(siteUpdateEntity);
                await _tenantUow.SaveChangesAsync();

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> GenerateDefectChecklistFormPdfAsync(Guid defectChecklistFormId, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var defectChecklistResult = await _projectService.GetDefectChecklistFormByIdAsync(defectChecklistFormId);
                if (defectChecklistResult.Result != Result.Succeeded || defectChecklistResult.Data == null)
                {
                    serviceResponse.AddError(defectChecklistResult.Error ?? _errorMessages.BadRequest("Defect checklist form not found."));
                    return serviceResponse;
                }

                var defectChecklistForm = defectChecklistResult.Data;
                var project = await _tenantUow.GetRepository<BuildLah.Project.Domains.Project>()
                    .Table(true)
                    .FirstOrDefaultAsync(p => p.Id == defectChecklistForm.ProjectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Project not found."));
                    return serviceResponse;
                }

                var consultantResult = await _tenantService.GetUserProfileByIdAsync(defectChecklistForm.CreatedBy.ToString());
                if (consultantResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(consultantResult.Error ?? _errorMessages.BadRequest("Consultant not found."));
                    return serviceResponse;
                }

                var model = new DefectChecklistFormTemplateModel
                {
                    ProjectName = defectChecklistForm.ProjectName ?? project.ProjectName ?? string.Empty,
                    InspectionDate = defectChecklistForm.CreatedAt,
                    InspectionRows = BuildDefectChecklistRows(defectChecklistForm.Checklist),
                    ConsultantName = consultantResult.Data?.FullName ?? string.Empty,
                    ConsultantDate = defectChecklistForm.CreatedAt,
                    ClientName = project.ClientName ?? string.Empty,
                    ClientDate = defectChecklistForm.CreatedAt
                };

                var repoRoot = GetRepositoryRoot(_hostEnvironment.ContentRootPath);
                var templatePath = Path.Combine(
                    repoRoot,
                    "Modules",
                    "BuildLah.Document",
                    "Templates",
                    "defect-checklist-form.html");

                if (!File.Exists(templatePath))
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Defect checklist form template not found."));
                    return serviceResponse;
                }

                var templateContent = await File.ReadAllTextAsync(templatePath, Encoding.UTF8);
                var renderedHtml = ReplaceDefectChecklistTemplatePlaceholders(templateContent, model);
                var pdfBytes = GeneratePdfFromHtml(renderedHtml, templatePath);

                var projectName = string.IsNullOrWhiteSpace(model.ProjectName) ? "DefectChecklistForm" : model.ProjectName;
                var fileName = $"DefectChecklistForm_{SanitizeFileName(projectName)}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";
                var attachmentResult = await UploadDocumentAttachmentAsync(pdfBytes, fileName, defectChecklistFormId, tenantId, userId, userFullName);
                if (attachmentResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(attachmentResult.Error ?? _errorMessages.BadRequest("Failed to upload defect checklist form."));
                    return serviceResponse;
                }

                var defectChecklistEntity = await _tenantUow.GetRepository<BuildLah.Project.Domains.DefectChecklistForm>()
                    .Table(false)
                    .FirstOrDefaultAsync(df => df.Id == defectChecklistFormId);

                if (defectChecklistEntity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Defect checklist form not found."));
                    return serviceResponse;
                }

                defectChecklistEntity.DocumentAttachmentId = attachmentResult.Data;
                await _tenantUow.GetRepository<BuildLah.Project.Domains.DefectChecklistForm>().UpdateAsync(defectChecklistEntity);
                await _tenantUow.SaveChangesAsync();

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> GenerateWarrantyFormPdfAsync(Guid warrantyFormId, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var warrantyFormResult = await _projectService.GetWarrantyFormByIdAsync(warrantyFormId);
                if (warrantyFormResult.Result != Result.Succeeded || warrantyFormResult.Data == null)
                {
                    serviceResponse.AddError(warrantyFormResult.Error ?? _errorMessages.BadRequest("Warranty form not found."));
                    return serviceResponse;
                }

                var warrantyForm = warrantyFormResult.Data;
                var companyResult = await _tenantService.GetCompanyProfileAsync();
                if (companyResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(companyResult.Error ?? _errorMessages.BadRequest("Company profile not found."));
                    return serviceResponse;
                }

                var consultantResult = await _tenantService.GetUserProfileByIdAsync(warrantyForm.ConsultantUserId.ToString());
                if (consultantResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(consultantResult.Error ?? _errorMessages.BadRequest("Consultant not found."));
                    return serviceResponse;
                }

                var model = new WarrantyFormTemplateModel
                {
                    CompanyName = companyResult.Data?.CompanyName ?? string.Empty,
                    RegisterNo = companyResult.Data?.CompanyRegistrationNumber ?? string.Empty,
                    LogoUrl = companyResult.Data?.LogoUrl ?? string.Empty,
                    ClientName = warrantyForm.ClientName ?? string.Empty,
                    ContactName = warrantyForm.ContactName ?? string.Empty,
                    Address = warrantyForm.ContactAddress ?? string.Empty,
                    Date = warrantyForm.CreatedAt,
                    ProjectCode = warrantyForm.ProjectCode ?? string.Empty,
                    Consultant = consultantResult.Data?.FullName ?? string.Empty,
                    HandoverDate = warrantyForm.DateOfHandover,
                    WarrantyEndDate = warrantyForm.WarrantyValidUntilDate
                };

                var repoRoot = GetRepositoryRoot(_hostEnvironment.ContentRootPath);
                var templatePath = Path.Combine(
                    repoRoot,
                    "Modules",
                    "BuildLah.Document",
                    "Templates",
                    "warranty-form.html");

                if (!File.Exists(templatePath))
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Warranty form template not found."));
                    return serviceResponse;
                }

                var templateContent = await File.ReadAllTextAsync(templatePath, Encoding.UTF8);
                var renderedHtml = ReplaceWarrantyTemplatePlaceholders(templateContent, model);
                var pdfBytes = GeneratePdfFromHtml(renderedHtml, templatePath);

                var projectCode = string.IsNullOrWhiteSpace(model.ProjectCode) ? "WarrantyForm" : model.ProjectCode;
                var fileName = $"WarrantyForm_{SanitizeFileName(projectCode)}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";
                var attachmentResult = await UploadDocumentAttachmentAsync(pdfBytes, fileName, warrantyFormId, tenantId, userId, userFullName);
                if (attachmentResult.Result != Result.Succeeded)
                {
                    serviceResponse.AddError(attachmentResult.Error ?? _errorMessages.BadRequest("Failed to upload warranty form."));
                    return serviceResponse;
                }

                var warrantyFormEntity = await _tenantUow.GetRepository<BuildLah.Project.Domains.WarrantyForm>()
                    .Table(false)
                    .FirstOrDefaultAsync(wf => wf.Id == warrantyFormId);

                if (warrantyFormEntity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Warranty form not found."));
                    return serviceResponse;
                }

                warrantyFormEntity.DocumentAttachmentId = attachmentResult.Data;
                await _tenantUow.GetRepository<BuildLah.Project.Domains.WarrantyForm>().UpdateAsync(warrantyFormEntity);
                await _tenantUow.SaveChangesAsync();

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        private static string ReplaceHandoverTemplatePlaceholders(string templateContent, HandoverFormTemplateModel model)
        {
            var replacements = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                ["{{companyName}}"] = model.CompanyName ?? string.Empty,
                ["{{registerNo}}"] = model.RegisterNo ?? string.Empty,
                ["{{companyAddress}}"] = model.CompanyAddress ?? string.Empty,
                ["{{logoUrl}}"] = model.LogoUrl ?? string.Empty,
                ["{{clientName}}"] = model.ClientName ?? string.Empty,
                ["{{contact}}"] = model.ContactName ?? string.Empty,
                ["{{address}}"] = model.Address ?? string.Empty,
                ["{{date}}"] = FormatDate(model.Date),
                ["{{projectNo}}"] = model.ProjectCode ?? string.Empty,
                ["{{consultant}}"] = model.Consultant ?? string.Empty,
                ["{{requiredWorkingDays}}"] = model.RequiredWorkingDays.ToString()
            };

            var rendered = templateContent;
            foreach (var replacement in replacements)
            {
                rendered = rendered.Replace(replacement.Key, replacement.Value);
            }

            return rendered;
        }

        private static string ReplaceSiteUpdateTemplatePlaceholders(string templateContent, SiteUpdateFormTemplateModel model)
        {
            var replacements = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                ["{{projectName}}"] = model.ProjectName ?? string.Empty,
                ["{{projectManager}}"] = model.ProjectManager ?? string.Empty,
                ["{{reportDate}}"] = FormatDate(model.ReportDate),
                ["{{reportNo}}"] = model.ReportNo ?? string.Empty,
                ["{{siteUpdateRows}}"] = model.SiteUpdateRows ?? string.Empty,
                ["{{companyName}}"] = model.CompanyName ?? string.Empty
            };

            var rendered = templateContent;
            foreach (var replacement in replacements)
            {
                rendered = rendered.Replace(replacement.Key, replacement.Value);
            }

            return rendered;
        }

        private static string ReplaceDefectChecklistTemplatePlaceholders(string templateContent, DefectChecklistFormTemplateModel model)
        {
            var replacements = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                ["{{inspectionDate}}"] = FormatDate(model.InspectionDate),
                ["{{projectName}}"] = model.ProjectName ?? string.Empty,
                ["{{inspectionRows}}"] = model.InspectionRows ?? string.Empty,
                ["{{consultantName}}"] = model.ConsultantName ?? string.Empty,
                ["{{consultantDate}}"] = FormatDate(model.ConsultantDate),
                ["{{clientName}}"] = model.ClientName ?? string.Empty,
                ["{{clientDate}}"] = FormatDate(model.ClientDate)
            };

            var rendered = templateContent;
            foreach (var replacement in replacements)
            {
                rendered = rendered.Replace(replacement.Key, replacement.Value);
            }

            return rendered;
        }

        private static string ReplaceWarrantyTemplatePlaceholders(string templateContent, WarrantyFormTemplateModel model)
        {
            var replacements = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                ["{{companyName}}"] = model.CompanyName ?? string.Empty,
                ["{{registerNo}}"] = model.RegisterNo ?? string.Empty,
                ["{{line1}}"] = model.Line1 ?? string.Empty,
                ["{{line2}}"] = model.Line2 ?? string.Empty,
                ["{{city}}"] = model.City ?? string.Empty,
                ["{{postcode}}"] = model.Postcode ?? string.Empty,
                ["{{state}}"] = model.State ?? string.Empty,
                ["{{logoUrl}}"] = model.LogoUrl ?? string.Empty,
                ["{{clientName}}"] = model.ClientName ?? string.Empty,
                ["{{contact}}"] = model.ContactName ?? string.Empty,
                ["{{address}}"] = model.Address ?? string.Empty,
                ["{{date}}"] = FormatDate(model.Date),
                ["{{projectNo}}"] = model.ProjectCode ?? string.Empty,
                ["{{consultant}}"] = model.Consultant ?? string.Empty,
                ["{{handoverDate}}"] = FormatDate(model.HandoverDate),
                ["{{warrantyEndDate}}"] = FormatDate(model.WarrantyEndDate)
            };

            var rendered = templateContent;
            foreach (var replacement in replacements)
            {
                rendered = rendered.Replace(replacement.Key, replacement.Value);
            }

            return rendered;
        }

        private static string BuildSiteUpdateRows(IReadOnlyList<BuildLah.Project.Models.SiteUpdateItem> updates)
        {
            if (updates == null || updates.Count == 0)
            {
                return "<tr><td class=\"no-col\">1</td><td class=\"content-col\"><div class=\"remarks\"><div class=\"remarks-title\"><span class=\"dot\"></span>Remarks</div><div class=\"remarks-text\">No updates provided.</div></div></td></tr>";
            }

            var builder = new StringBuilder();
            for (var index = 0; index < updates.Count; index++)
            {
                var update = updates[index];
                builder.Append("<tr class=\"avoid-break\">");
                builder.Append("<td class=\"no-col\">");
                builder.Append(index + 1);
                builder.Append("</td>");
                builder.Append("<td class=\"content-col\">");

                if (update.Pictures != null && update.Pictures.Count > 0)
                {
                    builder.Append("<div class=\"photo-grid\">");
                    foreach (var picture in update.Pictures)
                    {
                        if (string.IsNullOrWhiteSpace(picture.DisplayUrl))
                        {
                            continue;
                        }

                        var imageUrl = WebUtility.HtmlEncode(picture.DisplayUrl);
                        builder.Append("<img src=\"");
                        builder.Append(imageUrl);
                        builder.Append("\" class=\"photo\" />");
                    }
                    builder.Append("</div>");
                }

                builder.Append("<div class=\"remarks\">");
                builder.Append("<div class=\"remarks-title\"><span class=\"dot\"></span>Remarks</div>");
                builder.Append("<div class=\"remarks-text\">");
                builder.Append(WebUtility.HtmlEncode(update.Remarks ?? string.Empty));
                builder.Append("</div>");
                builder.Append("</div>");
                builder.Append("</td>");
                builder.Append("</tr>");
            }

            return builder.ToString();
        }

        private static string BuildDefectChecklistRows(IReadOnlyList<BuildLah.Project.Models.DefectChecklistItemWithAttachments> checklist)
        {
            if (checklist == null || checklist.Count == 0)
            {
                return "<tr><td class=\"col-no\">1</td><td class=\"col-before\"><div class=\"caption\">No checklist items provided.</div></td><td class=\"col-after\"></td><td class=\"col-status\">-</td></tr>";
            }

            var builder = new StringBuilder();
            for (var index = 0; index < checklist.Count; index++)
            {
                var item = checklist[index];
                builder.Append("<tr class=\"avoid-break\">");
                builder.Append("<td class=\"col-no\">");
                builder.Append(index + 1);
                builder.Append("</td>");
                builder.Append("<td class=\"col-before\">");

                if (!string.IsNullOrWhiteSpace(item.ChecklistName))
                {
                    builder.Append("<div class=\"caption\"><strong>");
                    builder.Append(WebUtility.HtmlEncode(item.ChecklistName));
                    builder.Append("</strong></div>");
                }

                AppendChecklistImages(builder, item.BeforeAttachments);
                if (!string.IsNullOrWhiteSpace(item.BeforeRemarks))
                {
                    builder.Append("<div class=\"caption\">");
                    builder.Append(WebUtility.HtmlEncode(item.BeforeRemarks));
                    builder.Append("</div>");
                }
                builder.Append("</td>");

                builder.Append("<td class=\"col-after\">");
                AppendChecklistImages(builder, item.AfterAttachments);
                if (!string.IsNullOrWhiteSpace(item.AfterRemarks))
                {
                    builder.Append("<div class=\"caption\">");
                    builder.Append(WebUtility.HtmlEncode(item.AfterRemarks));
                    builder.Append("</div>");
                }
                builder.Append("</td>");

                builder.Append("<td class=\"col-status\">");
                builder.Append(WebUtility.HtmlEncode(GetChecklistStatusLabel(item.ChecklistStatus)));
                builder.Append("</td>");
                builder.Append("</tr>");
            }

            return builder.ToString();
        }

        private async Task<ServiceResponse<Guid>> UploadDocumentAttachmentAsync(
            byte[] pdfBytes,
            string fileName,
            Guid referenceId,
            string tenantId,
            string userId,
            string userFullName)
        {
            var serviceResponse = new ServiceResponse<Guid>();

            var formFile = new InMemoryFormFile(pdfBytes, fileName, "application/pdf");

            var request = new CreateAttachmentRequest
            {
                File = formFile,
                ReferenceId = referenceId,
                Module = AttachmentModule.Project,
                SubModule = AttachmentSubModule.ProjectDocument,
                ContentCategory = ContentCategoryType.Documents.ToString()
            };

            var uploadResult = await _attachmentService.CreateAttachmentAsync(request, tenantId, userId, userFullName);
            if (uploadResult.Result != Result.Succeeded || uploadResult.Data == null)
            {
                serviceResponse.AddError(uploadResult.Error ?? _errorMessages.BadRequest("Attachment upload failed."));
                return serviceResponse;
            }

            serviceResponse.Data = uploadResult.Data.Id;
            return serviceResponse;
        }

        private static void AppendChecklistImages(StringBuilder builder, IReadOnlyList<BuildLah.Project.Models.FormAttachment> attachments)
        {
            if (attachments == null || attachments.Count == 0)
            {
                return;
            }

            foreach (var attachment in attachments)
            {
                if (string.IsNullOrWhiteSpace(attachment.DisplayUrl))
                {
                    continue;
                }

                var imageUrl = WebUtility.HtmlEncode(attachment.DisplayUrl);
                builder.Append("<img src=\"");
                builder.Append(imageUrl);
                builder.Append("\" class=\"photo\" />");
            }
        }

        private static string GetChecklistStatusLabel(BuildLah.Project.Models.DefectChecklistItemStatus? status)
        {
            return status switch
            {
                BuildLah.Project.Models.DefectChecklistItemStatus.Completed => "Completed",
                BuildLah.Project.Models.DefectChecklistItemStatus.InProgress => "In Progress",
                _ => "-"
            };
        }

        private sealed class InMemoryFormFile : IFormFile
        {
            private readonly MemoryStream _stream;

            public InMemoryFormFile(byte[] content, string fileName, string contentType)
            {
                _stream = new MemoryStream(content);
                FileName = fileName;
                ContentType = contentType;
                Name = "file";
                Headers = new HeaderDictionary();
                ContentDisposition = string.Empty;
                Length = _stream.Length;
            }

            public string ContentType { get; set; }
            public string ContentDisposition { get; set; }
            public IHeaderDictionary Headers { get; set; }
            public long Length { get; }
            public string Name { get; }
            public string FileName { get; }

            public Stream OpenReadStream()
            {
                _stream.Position = 0;
                return _stream;
            }

            public void CopyTo(Stream target)
            {
                _stream.Position = 0;
                _stream.CopyTo(target);
            }

            public async Task CopyToAsync(Stream target, CancellationToken cancellationToken = default)
            {
                _stream.Position = 0;
                await _stream.CopyToAsync(target, cancellationToken);
            }
        }

        private static string FormatDate(DateTime? value)
        {
            return value?.ToString("dd MMM yyyy") ?? string.Empty;
        }

        private static byte[] GeneratePdfFromHtml(string html, string templatePath)
        {
            var converter = PdfConverter;
            var basePath = Path.GetDirectoryName(templatePath) ?? string.Empty;
            var htmlContent = AddBaseTag(html, basePath);
            var document = new HtmlToPdfDocument
            {
                GlobalSettings = new GlobalSettings
                {
                    ColorMode = ColorMode.Color,
                    Orientation = Orientation.Portrait,
                    PaperSize = PaperKind.A4,
                    Margins = new MarginSettings { Top = 20, Bottom = 20, Left = 20, Right = 20 }
                },
                Objects =
                {
                    new ObjectSettings
                    {
                        HtmlContent = htmlContent,
                        WebSettings = new WebSettings
                        {
                            DefaultEncoding = "utf-8",
                            LoadImages = true,
                            EnableIntelligentShrinking = true,
                            UserStyleSheet = string.Empty
                        },
                        HeaderSettings = { Spacing = 0 },
                        FooterSettings = { Spacing = 0 }
                    }
                }
            };

            return converter.Convert(document);
        }

        private static string SanitizeFileName(string value)
        {
            var invalidChars = Path.GetInvalidFileNameChars();
            var builder = new StringBuilder(value.Length);
            foreach (var character in value)
            {
                builder.Append(Array.IndexOf(invalidChars, character) >= 0 ? '_' : character);
            }

            return builder.ToString();
        }

        private static string GetRepositoryRoot(string contentRootPath)
        {
            var directory = new DirectoryInfo(contentRootPath);
            while (directory != null)
            {
                var solutionPath = Path.Combine(directory.FullName, "build-lah-api.sln");
                if (File.Exists(solutionPath))
                {
                    return directory.FullName;
                }

                directory = directory.Parent;
            }

            return contentRootPath;
        }

        private static string AddBaseTag(string html, string basePath)
        {
            if (string.IsNullOrWhiteSpace(basePath))
            {
                return html;
            }

            var baseUri = new Uri(basePath.EndsWith(Path.DirectorySeparatorChar.ToString(), StringComparison.Ordinal)
                ? basePath
                : basePath + Path.DirectorySeparatorChar).AbsoluteUri;

            var baseTag = $"<base href=\"{baseUri}\" />";
            var headIndex = html.IndexOf("<head", StringComparison.OrdinalIgnoreCase);
            if (headIndex < 0)
            {
                return baseTag + html;
            }

            var headCloseIndex = html.IndexOf(">", headIndex, StringComparison.OrdinalIgnoreCase);
            if (headCloseIndex < 0)
            {
                return baseTag + html;
            }

            return html.Insert(headCloseIndex + 1, baseTag);
        }

        private static readonly IConverter PdfConverter = new SynchronizedConverter(new PdfTools());
    }
}
