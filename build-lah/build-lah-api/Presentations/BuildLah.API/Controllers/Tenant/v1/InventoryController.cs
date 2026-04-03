using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Inventory.Dtos;
using BuildLah.Inventory.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/inventory")]
    [Authorize]
    [ApiController]
    public class InventoryController : BaseApiController
    {
        private readonly IItemService _itemService;
        private readonly ITenantWorkContext _workContext;
        private readonly ICategoryService _categoryService;

        public InventoryController(
            IItemService itemService,
            ICategoryService categoryService,
            ITenantWorkContext workContext
            )
        {
            _itemService = itemService;
            _categoryService = categoryService;
            _workContext = workContext;
        }

        [Route("items")]
        [HttpPost]
        public async Task<IActionResult> AddItem([FromBody] CreateItemRequest model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _itemService.AddItemAsync(userId, model);
            return Result(response);
        }

        [Route("items/{itemId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteItem([FromRoute] Guid itemId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _itemService.DeleteItemAsync(userId, itemId);
            return Result(response);
        }

        [Route("items")]
        [HttpGet]
        public async Task<IActionResult> GetItems([FromQuery] GetItemsRequest model)
        {
            var response = await _itemService.GetItemsAsync(model);
            return Result(response);
        }

        [Route("items/all")]
        [HttpGet]
        public async Task<IActionResult> GetAllItems()
        {
            var response = await _itemService.GetAllItemsAsync();
            return Result(response);
        }

        [Route("items/{itemId}")]
        [HttpGet]
        public async Task<IActionResult> GetItemById([FromRoute] Guid itemId)
        {
            var response = await _itemService.GetItemByIdAsync(itemId);
            return Result(response);
        }

        [Route("items/{itemId}")]
        [HttpPut]
        public async Task<IActionResult> UpdateItem([FromRoute] Guid itemId, [FromBody] CreateItemRequest model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _itemService.UpdateItemAsync(userId, itemId, model);
            return Result(response);
        }

        [Route("items/export")]
        [HttpPost]
        public async Task<IActionResult> ExportItems([FromBody] GetItemsRequest model)
        {
            var response = await _itemService.ExportItems(model);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/octet-stream", "items_export.xlsx");
            }
            return Result(response);
        }

        [Route("categories")]
        [HttpPost]
        public async Task<IActionResult> AddCategory([FromBody] CreateCategoryRequest model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _categoryService.AddCategoryAsync(userId, model);
            return Result(response);
        }

        [Route("categories/{categoryId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteCategory([FromRoute] Guid categoryId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _categoryService.DeleteCategoryAsync(userId, categoryId);
            return Result(response);
        }

        [Route("categories")]
        [HttpGet]
        public async Task<IActionResult> GetCategories([FromQuery] GetCategoriesRequest model)
        {
            var response = await _categoryService.GetCategoriesAsync(model);
            return Result(response);
        }

        [Route("categories/all")]
        [HttpGet]
        public async Task<IActionResult> GetAllCategories()
        {
            var response = await _categoryService.GetAllCategoriesAsync();
            return Result(response);
        }

        [Route("categories/{categoryId}")]
        [HttpGet]
        public async Task<IActionResult> GetCategoryById([FromRoute] Guid categoryId)
        {
            var response = await _categoryService.GetCategoryByIdAsync(categoryId);
            return Result(response);
        }

        [Route("categories/{categoryId}")]
        [HttpPut]
        public async Task<IActionResult> UpdateCategory([FromRoute] Guid categoryId, [FromBody] CreateCategoryRequest model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _categoryService.UpdateCategoryAsync(userId, categoryId, model);
            return Result(response);
        }

        [Route("categories/export")]
        [HttpPost]
        public async Task<IActionResult> ExportCategory([FromBody] GetCategoriesRequest model)
        {
            var response = await _categoryService.ExportCategoryAsync(model);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/octet-stream", "categories_export.xlsx");
            }
            return Result(response);
        }

        [Route("categories/batch-upload")]
        [HttpPost]
        public async Task<IActionResult> BatchUploadCategories([FromForm] BatchUploadCategoryRequest model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _categoryService.BatchUploadCategoriesAsync(userId, model);
            return Result(response);
        }

        [Route("categories/template")]
        [HttpGet]
        public async Task<IActionResult> DownloadCategoryTemplate()
        {
            var response = await _categoryService.DownloadCategoryTemplateAsync();
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "category_template.xlsx");
            }
            return Result(response);
        }

        [Route("items/batch-upload")]
        [HttpPost]
        public async Task<IActionResult> BatchUploadItems([FromForm] BatchUploadItemRequest model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _itemService.BatchUploadItemsAsync(userId, model);
            return Result(response);
        }

        [Route("items/template")]
        [HttpGet]
        public async Task<IActionResult> DownloadItemTemplate()
        {
            var response = await _itemService.DownloadItemTemplateAsync();
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "item_template.xlsx");
            }
            return Result(response);
        }

        [Route("item-units/{itemUnitId}/toggle")]
        [HttpPut]
        public async Task<IActionResult> ToggleItemUnit([FromRoute] Guid itemUnitId)
        {
            var response = await _itemService.ToggleItemUnit(itemUnitId);
            return Result(response);
        }

        [Route("item-units")]
        [HttpGet]
        public async Task<IActionResult> GetItemUnits([FromQuery] bool? isActive)
        {
            var response = await _itemService.GetItemUnits(isActive);
            return Result(response);
        }
    }
}
