namespace BuildLah.Document.Models
{
    public class DocumentSettings
    {
        public string DefaultFontFamily { get; set; } = "Arial";
        public int DefaultFontSize { get; set; } = 10;
        public bool EnableDocumentStorage { get; set; } = false;
        public string StorageContainerName { get; set; } = "documents";
        public int SasTokenExpiryHours { get; set; } = 24;
        public string DocumentBasePath { get; set; } = "GeneratedDocuments";
        public bool EnableWatermark { get; set; } = false;
        public string WatermarkText { get; set; } = "DRAFT";
    }
}
