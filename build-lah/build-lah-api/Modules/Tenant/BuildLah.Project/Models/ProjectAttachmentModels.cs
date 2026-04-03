using System;
using BuildLah.Library.Core;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Project.Models
{
    public class ProjectAttachmentListingRequest : PagedRequest
    {
        public Guid ProjectId { get; set; }
        public DocumentCategory? Category { get; set; }
        public DateTime? UploadedFrom { get; set; }
        public DateTime? UploadedTo { get; set; }
    }

    public class ProjectAttachmentListingResponse
    {
        public Guid Id { get; set; }
        public string FileName { get; set; }
        public string ProjectName { get; set; }
        public DocumentType DocumentType { get; set; }
        public DocumentCategory DocumentCategory { get; set; }
        public string UploadedBy { get; set; }
        public DateTime DateUploaded { get; set; }
        public string Url { get; set; }
    }

    public class ProjectAttachmentDetailResponse
    {
        public string FileName { get; set; }
        public string ProjectName { get; set; }
        public DocumentType DocumentType { get; set; }
        public DocumentCategory DocumentCategory { get; set; }
        public string UploadedBy { get; set; }
        public DateTime DateUploaded { get; set; }
        public string Url { get; set; }
    }

    public class BulkDownloadAttachmentsRequest
    {
        public List<Guid> AttachmentIds { get; set; } = new List<Guid>();
    }

    public class UploadProjectAttachmentRequest
    {
        public Guid ProjectId { get; set; }
        public DocumentType Type { get; set; }
        public DocumentCategory Category { get; set; }
        public List<IFormFile> Files { get; set; } = new List<IFormFile>();
    }
}
