using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Document.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/document")]
    [Authorize]
    [ApiController]
    public class DocumentController : BaseApiController
    {
        private readonly IDocumentService _documentService;
        private readonly ITenantWorkContext _workContext;

        public DocumentController(IDocumentService documentService, ITenantWorkContext workContext)
        {
            _documentService = documentService;
            _workContext = workContext;
        }

        /// <summary>
        /// Generate warranty form PDF by warranty form ID
        /// </summary>
        /// <param name="warrantyFormId">Warranty form ID</param>
        [HttpPost("warranty-form/{warrantyFormId}/generate")]
        public async Task<IActionResult> GenerateWarrantyFormPdf([FromRoute] Guid warrantyFormId)
        {
            var result = await _documentService.GenerateWarrantyFormPdfAsync(
                warrantyFormId,
                _workContext.GetCurrentTenantId(),
                _workContext.GetCurrentUserId(),
                _workContext.GetCurrentUserFullName());
            return Result(result);
        }

        /// <summary>
        /// Generate handover form PDF by handover form ID
        /// </summary>
        /// <param name="handoverFormId">Handover form ID</param>
        [HttpPost("handover-form/{handoverFormId}/generate")]
        public async Task<IActionResult> GenerateHandoverFormPdf([FromRoute] Guid handoverFormId)
        {
            var result = await _documentService.GenerateHandoverFormPdfAsync(
                handoverFormId,
                _workContext.GetCurrentTenantId(),
                _workContext.GetCurrentUserId(),
                _workContext.GetCurrentUserFullName());
            return Result(result);
        }

        /// <summary>
        /// Generate site update form PDF by site update form ID
        /// </summary>
        /// <param name="siteUpdateFormId">Site update form ID</param>
        [HttpPost("site-update-form/{siteUpdateFormId}/generate")]
        public async Task<IActionResult> GenerateSiteUpdateFormPdf([FromRoute] Guid siteUpdateFormId)
        {
            var result = await _documentService.GenerateSiteUpdateFormPdfAsync(
                siteUpdateFormId,
                _workContext.GetCurrentTenantId(),
                _workContext.GetCurrentUserId(),
                _workContext.GetCurrentUserFullName());
            return Result(result);
        }

        /// <summary>
        /// Generate defect checklist form PDF by defect checklist form ID
        /// </summary>
        /// <param name="defectChecklistFormId">Defect checklist form ID</param>
        [HttpPost("defect-checklist-form/{defectChecklistFormId}/generate")]
        public async Task<IActionResult> GenerateDefectChecklistFormPdf([FromRoute] Guid defectChecklistFormId)
        {
            var result = await _documentService.GenerateDefectChecklistFormPdfAsync(
                defectChecklistFormId,
                _workContext.GetCurrentTenantId(),
                _workContext.GetCurrentUserId(),
                _workContext.GetCurrentUserFullName());
            return Result(result);
        }
    }
}
