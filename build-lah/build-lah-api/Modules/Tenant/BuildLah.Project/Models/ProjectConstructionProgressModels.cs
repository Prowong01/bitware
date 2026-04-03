using System;
using BuildLah.Library.Core;

namespace BuildLah.Project.Models
{
    public class ProjectConstructionProgressListingRequest : PagedRequest
    {
        public Guid ProjectId { get; set; }
        public DateTime? DateFrom { get; set; }
        public DateTime? DateTo { get; set; }
        public bool? IsDraft { get; set; }
        public ProjectFormType? FormType { get; set; }
    }

    public class ProjectConstructionProgressListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedByName { get; set; } = string.Empty;
        public Guid? DocumentAttachmentId { get; set; }
        public string? DocumentDownloadUrl { get; set; }
        public string? DocumentFileName { get; set; }
        public FormStatus Status { get; set; }
        public ProjectFormType Type { get; set; }
    }
}
