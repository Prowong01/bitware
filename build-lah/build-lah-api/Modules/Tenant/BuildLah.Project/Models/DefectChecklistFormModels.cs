using System;
using System.Collections.Generic;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Project.Models
{
    public class UpsertDefectChecklistFormRequest
    {
        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;
        public List<UpsertDefectChecklistItem> Checklist { get; set; } = new List<UpsertDefectChecklistItem>();
        public FormStatus Status { get; set; }
    }

    public class UpsertDefectChecklistItem
    {
        public string? ChecklistName { get; set; }
        public List<FormAttachment> BeforeExisting { get; set; } = new List<FormAttachment>();
        public List<IFormFile> BeforeAttachments { get; set; } = new List<IFormFile>();
        public string? BeforeRemarks { get; set; }
        public List<FormAttachment> AfterExisting { get; set; } = new List<FormAttachment>();
        public List<IFormFile> AfterAttachments { get; set; } = new List<IFormFile>();
        public string? AfterRemarks { get; set; }
        public DefectChecklistItemStatus? ChecklistStatus { get; set; }
    }

    public class DefectChecklistItemWithAttachments
    {
        public string ChecklistName { get; set; } = string.Empty;
        public List<FormAttachment> BeforeAttachments { get; set; } = new List<FormAttachment>();
        public string? BeforeRemarks { get; set; }
        public List<FormAttachment> AfterAttachments { get; set; } = new List<FormAttachment>();
        public string? AfterRemarks { get; set; }
        public DefectChecklistItemStatus? ChecklistStatus { get; set; }
    }

    public class DefectChecklistFormDetailResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;
        public List<DefectChecklistItemWithAttachments> Checklist { get; set; } = new List<DefectChecklistItemWithAttachments>();
        public DateTime CreatedAt { get; set; }
        public Guid CreatedBy { get; set; }
        public Guid? DocumentAttachmentId { get; set; }
        public string? DocumentDownloadUrl { get; set; }
        public string? DocumentFileName { get; set; }
        public FormStatus Status { get; set; }
    }
}
