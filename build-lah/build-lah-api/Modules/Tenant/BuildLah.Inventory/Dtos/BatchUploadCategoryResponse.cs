using System.Collections.Generic;

namespace BuildLah.Inventory.Dtos
{
    public class BatchUploadCategoryResponse
    {
        public int TotalRows { get; set; }
        public int SuccessCount { get; set; }
        public int SkippedCount { get; set; }
        public int EditedCount { get; set; }
        public int ErrorCount { get; set; }
        public List<BatchUploadError> Errors { get; set; } = new List<BatchUploadError>();
        public List<BatchUploadSkippedItem> Skipped { get; set; } = new List<BatchUploadSkippedItem>();
    }
}
