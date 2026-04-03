using BuildLah.Commons;
using BuildLah.Inventory.Dtos;
using BuildLah.Library.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Services
{
    public interface IItemService
    {
        Task<ServiceResponse<bool>> AddItemAsync(Guid userId, CreateItemRequest model);
        Task<ServiceResponse<GetItemResponse>> UpdateItemAsync(Guid userId, Guid itemId, CreateItemRequest model);
        Task<ServiceResponse<bool>> DeleteItemAsync(Guid userId, Guid itemId);
        Task<ServiceResponse<GetItemResponse>> GetItemByIdAsync(Guid itemId);
        Task<ServiceResponse<PagedList<GetItemsResponse>>> GetItemsAsync(GetItemsRequest model);
        Task<ServiceResponse<List<GetItemsResponse>>> GetAllItemsAsync();
        Task<ServiceResponse<byte[]>> ExportItems(GetItemsRequest model);
        Task<ServiceResponse<BatchUploadItemResponse>> BatchUploadItemsAsync(Guid userId, BatchUploadItemRequest model);
        Task<ServiceResponse<byte[]>> DownloadItemTemplateAsync();
        Task<ServiceResponse<bool>> ToggleItemUnit(Guid itemUnitId);
        Task<ServiceResponse<List<GetItemUnitsResponse>>> GetItemUnits(bool? isActive);
    }
}
