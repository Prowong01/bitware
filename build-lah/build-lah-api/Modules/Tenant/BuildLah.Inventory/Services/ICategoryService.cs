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
    public interface ICategoryService
    {
        Task<ServiceResponse<bool>> AddCategoryAsync(Guid userId, CreateCategoryRequest model);
        Task<ServiceResponse<bool>> DeleteCategoryAsync(Guid userId, Guid categoryId);
        Task<ServiceResponse<PagedList<GetCategoriesResponse>>> GetCategoriesAsync(GetCategoriesRequest model);
        Task<ServiceResponse<List<GetCategoriesResponse>>> GetAllCategoriesAsync();
        Task<ServiceResponse<GetCategoryResponse>> GetCategoryByIdAsync(Guid categoryId);
        Task<ServiceResponse<GetCategoryResponse>> UpdateCategoryAsync(Guid userId, Guid categoryId, CreateCategoryRequest model);
        Task<ServiceResponse<byte[]>> ExportCategoryAsync(GetCategoriesRequest model);
        Task<ServiceResponse<BatchUploadCategoryResponse>> BatchUploadCategoriesAsync(Guid userId, BatchUploadCategoryRequest model);
        Task<ServiceResponse<byte[]>> DownloadCategoryTemplateAsync();
    }
}
