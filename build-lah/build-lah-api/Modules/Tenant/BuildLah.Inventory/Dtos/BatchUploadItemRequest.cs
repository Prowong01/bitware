using Microsoft.AspNetCore.Http;

namespace BuildLah.Inventory.Dtos
{
    public class BatchUploadItemRequest
    {
        public IFormFile File { get; set; }
    }
}
