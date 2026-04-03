using System;

namespace BuildLah.Project.Models
{
    public class CreateWarrantyFormRequest
    {
        public Guid ProjectId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public string ContactName { get; set; } = string.Empty;
        public string ContactAddress { get; set; } = string.Empty;
        public string ProjectCode { get; set; } = string.Empty;
        public Guid ConsultantUserId { get; set; }
        public int RequiredWorkingDays { get; set; }
        public DateTime DateOfHandover { get; set; }
        public DateTime WarrantyValidUntilDate { get; set; }
    }

    public class WarrantyFormDetailResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public string ContactName { get; set; } = string.Empty;
        public string ContactAddress { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public string ProjectCode { get; set; } = string.Empty;
        public Guid ConsultantUserId { get; set; }
        public int RequiredWorkingDays { get; set; }
        public DateTime DateOfHandover { get; set; }
        public DateTime WarrantyValidUntilDate { get; set; }
        public Guid CreatedBy { get; set; }
        public Guid? DocumentAttachmentId { get; set; }
        public string? DocumentDownloadUrl { get; set; }
        public string? DocumentFileName { get; set; }
        public FormStatus Status { get; set; }
    }
}

