using BuildLah.Api.Controllers;
using BuildLah.Tenant.Dtos;
using BuildLah.Tenant.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/admin-settings")]
    [Authorize]
    [ApiController]
    public class AdminSettingsController : BaseApiController
    {
        private readonly ITenantService _tenantService;
        private readonly ICompanyBankDetailsService _companyBankDetailsService;
        private readonly IDocumentPrefixSettingsService _documentPrefixSettingsService;

        public AdminSettingsController(
            ITenantService tenantService,
            ICompanyBankDetailsService companyBankDetailsService,
            IDocumentPrefixSettingsService documentPrefixSettingsService)
        {
            _tenantService = tenantService;
            _companyBankDetailsService = companyBankDetailsService;
            _documentPrefixSettingsService = documentPrefixSettingsService;
        }

        #region Company Profile

        /// <summary>
        /// Get company profile for current tenant
        /// </summary>
        [HttpGet("company-profile")]
        public async Task<IActionResult> GetCompanyProfile()
        {
            var response = await _tenantService.GetCompanyProfileAsync();
            return Result(response);
        }

        /// <summary>
        /// Update company profile for current tenant
        /// </summary>
        [HttpPut("company-profile")]
        public async Task<IActionResult> UpdateCompanyProfile([FromBody] UpdateCompanyProfileRequest request)
        {
            var response = await _tenantService.UpdateCompanyProfileAsync(request);
            return Result(response);
        }

        #endregion

        #region Company Bank Details

        /// <summary>
        /// Get list of all company bank details
        /// </summary>
        [HttpGet("company-bank-details")]
        public async Task<IActionResult> GetCompanyBankDetailsListing()
        {
            var response = await _companyBankDetailsService.GetCompanyBankDetailsListingAsync();
            return Result(response);
        }

        /// <summary>
        /// Get company bank details by ID
        /// </summary>
        [HttpGet("company-bank-details/{id}")]
        public async Task<IActionResult> GetCompanyBankDetailsById(Guid id)
        {
            var response = await _companyBankDetailsService.GetCompanyBankDetailsByIdAsync(id);
            return Result(response);
        }

        /// <summary>
        /// Create new company bank details
        /// </summary>
        [HttpPost("company-bank-details")]
        public async Task<IActionResult> CreateCompanyBankDetails([FromBody] CreateCompanyBankDetailsRequest request)
        {
            var response = await _companyBankDetailsService.CreateCompanyBankDetailsAsync(request);
            return Result(response);
        }

        /// <summary>
        /// Update company bank details
        /// </summary>
        [HttpPut("company-bank-details/{id}")]
        public async Task<IActionResult> UpdateCompanyBankDetails(Guid id, [FromBody] UpdateCompanyBankDetailsRequest request)
        {
            var response = await _companyBankDetailsService.UpdateCompanyBankDetailsAsync(id, request);
            return Result(response);
        }

        /// <summary>
        /// Delete company bank details
        /// </summary>
        [HttpDelete("company-bank-details/{id}")]
        public async Task<IActionResult> DeleteCompanyBankDetails(Guid id)
        {
            var response = await _companyBankDetailsService.DeleteCompanyBankDetailsAsync(id);
            return Result(response);
        }

        /// <summary>
        /// Mark company bank details as default
        /// </summary>
        [HttpPost("company-bank-details/{id}/mark-as-default")]
        public async Task<IActionResult> MarkAsDefault(Guid id)
        {
            var response = await _companyBankDetailsService.MarkAsDefaultAsync(id);
            return Result(response);
        }

        #endregion

        #region Document Prefix Settings

        /// <summary>
        /// Get document prefix settings for current tenant
        /// </summary>
        [HttpGet("document-prefix-settings")]
        public async Task<IActionResult> GetDocumentPrefixSettings()
        {
            var response = await _documentPrefixSettingsService.GetDocumentPrefixSettingsAsync();
            return Result(response);
        }

        /// <summary>
        /// Update document prefix settings for current tenant
        /// </summary>
        [HttpPut("document-prefix-settings")]
        public async Task<IActionResult> UpdateDocumentPrefixSettings([FromBody] UpdateDocumentPrefixSettingsRequest request)
        {
            var response = await _documentPrefixSettingsService.UpdateDocumentPrefixSettingsAsync(request);
            return Result(response);
        }

        #endregion
    }
}
