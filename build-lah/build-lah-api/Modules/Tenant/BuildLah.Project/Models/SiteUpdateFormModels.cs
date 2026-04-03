using System;
using System.Collections.Generic;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Project.Models
{
    public class CreateSiteUpdateFormRequest
    {
        public Guid ProjectId { get; set; }
        public Guid ProjectManagerId { get; set; }
        public FormStatus Status { get; set; } = FormStatus.Submitted;
        public List<CreateSiteUpdateFormUpdate> Updates { get; set; } = new();
    }

    public class SiteUpdateFormDetailResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid ProjectManagerId { get; set; }
        public List<SiteUpdateItem> ParsedUpdates { get; set; } = new();
        public DateTime CreatedAt { get; set; }
        public Guid CreatedBy { get; set; }
        public Guid? DocumentAttachmentId { get; set; }
        public string? DocumentDownloadUrl { get; set; }
        public string? DocumentFileName { get; set; }
        public FormStatus Status { get; set; }
    }

    public class CreateSiteUpdateFormUpdate
    {
        public List<IFormFile> Files { get; set; } = new();
        public string Remarks { get; set; } = string.Empty;
    }

    public class SiteUpdateItem
    {
        public List<FormAttachment> Pictures { get; set; } = new();
        public string Remarks { get; set; } = string.Empty;
    }
}

