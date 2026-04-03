namespace BuildLah.Inventory.Dtos
{
    public class BatchUploadError
    {
        public int Row { get; set; }
        public string Field { get; set; }
        public string Message { get; set; }
    }
}
