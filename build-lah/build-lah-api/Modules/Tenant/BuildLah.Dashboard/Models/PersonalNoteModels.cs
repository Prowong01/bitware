using System;

namespace BuildLah.Dashboard.Models
{
    /// <summary>
    /// Request to create or update a personal note
    /// </summary>
    public class CreatePersonalNoteRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
    }

    /// <summary>
    /// Response model for personal note
    /// </summary>
    public class PersonalNoteResponse
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
