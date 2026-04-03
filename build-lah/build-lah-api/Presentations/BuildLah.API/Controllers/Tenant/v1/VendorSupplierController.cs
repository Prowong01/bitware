using BuildLah.Api.Controllers;
using BuildLah.ThirdParty.Dtos.CreateVendorSupplier;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierList;
using BuildLah.ThirdParty.Dtos.UpdateVendorSupplier;
using BuildLah.ThirdParty.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/vendor-supplier")]
    [Authorize]
    [ApiController]
    public class VendorSupplierController : BaseApiController
    {
        private readonly IThirdPartyService _thirdPartyService;

        public VendorSupplierController(IThirdPartyService thirdPartyService)
        {
            _thirdPartyService = thirdPartyService;
        }

        /// <summary>
        /// Get paginated list of vendor suppliers with search and filter capabilities
        /// </summary>
        /// <param name="request">Search and pagination parameters</param>
        /// <returns>Paginated list of vendor suppliers</returns>
        [HttpGet]
        public async Task<IActionResult> GetVendorSuppliers([FromQuery] GetVendorSupplierListRequest request)
        {
            var result = await _thirdPartyService.GetVendorSupplierListAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get all vendor suppliers without pagination
        /// </summary>
        /// <returns>List of all vendor suppliers</returns>
        [HttpGet("all")]
        public async Task<IActionResult> GetAllVendorSuppliers()
        {
            var result = await _thirdPartyService.GetAllVendorSuppliersAsync();
            return Result(result);
        }

        /// <summary>
        /// Get vendor supplier by ID
        /// </summary>
        /// <param name="id">Vendor supplier ID</param>
        /// <returns>Vendor supplier details</returns>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetVendorSupplierById(Guid id)
        {
            var result = await _thirdPartyService.GetVendorSupplierByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Create a new vendor supplier
        /// </summary>
        /// <param name="request">Vendor supplier creation details</param>
        /// <returns>Created vendor supplier information</returns>
        [HttpPost]
        public async Task<IActionResult> CreateVendorSupplier([FromBody] CreateVendorSupplierRequest request)
        {
            var result = await _thirdPartyService.CreateVendorSupplierAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Update an existing vendor supplier
        /// </summary>
        /// <param name="request">Updated vendor supplier details including ID</param>
        /// <returns>Updated vendor supplier information</returns>
        [HttpPut]
        public async Task<IActionResult> UpdateVendorSupplier([FromBody] UpdateVendorSupplierRequest request)
        {
            var result = await _thirdPartyService.UpdateVendorSupplierAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Delete a vendor supplier (soft delete)
        /// </summary>
        /// <param name="id">Vendor supplier ID to delete</param>
        /// <returns>Success status</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteVendorSupplier(Guid id)
        {
            var result = await _thirdPartyService.DeleteVendorSupplierAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Export vendor suppliers to Excel file with optional search and filter criteria
        /// </summary>
        /// <param name="request">Export parameters including search term and category filters</param>
        /// <returns>Excel file containing vendor supplier data</returns>
        [Route("export")]
        [HttpPost]
        public async Task<IActionResult> ExportVendorSuppliers([FromBody] GetVendorSupplierListRequest request)
        {
            var response = await _thirdPartyService.ExportVendorSuppliers(request);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/octet-stream", "vendor_suppliers_export.xlsx");
            }
            return Result(response);
        }

        /// <summary>
        /// Get all categories associated with a specific vendor/supplier
        /// </summary>
        /// <param name="vendorId">Vendor supplier ID</param>
        /// <returns>List of categories linked to this vendor</returns>
        [HttpGet("{vendorId}/categories")]
        public async Task<IActionResult> GetVendorCategories(Guid vendorId)
        {
            var result = await _thirdPartyService.GetVendorCategoriesAsync(vendorId);
            return Result(result);
        }
    }
}