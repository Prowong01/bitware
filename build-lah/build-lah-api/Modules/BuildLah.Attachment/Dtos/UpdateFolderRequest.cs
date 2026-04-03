namespace BuildLah.Attachment.Dtos
{
    public class UpdateFolderRequest
    {
        /// <summary>
        /// New folder name (optional)
        /// </summary>
        public string? Name { get; set; }

        /// <summary>
        /// New color (optional)
        /// </summary>
        public string? Color { get; set; }

        /// <summary>
        /// New content category (optional)
        /// </summary>
        public string? ContentCategory { get; set; }

        /// <summary>
        /// Toggle pinned status (optional)
        /// </summary>
        public bool? IsPinned { get; set; }

        /// <summary>
        /// Display order (optional)
        /// </summary>
        public int? DisplayOrder { get; set; }
    }
}
