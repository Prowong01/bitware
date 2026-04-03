using Microsoft.AspNetCore.Http;

namespace BuildLah.Inventory.Dtos
{
    public class BatchUploadCategoryRequest
    {
        public IFormFile File { get; set; }
    }
}
