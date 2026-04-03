using System;
using System.Collections.Generic;

namespace BuildLah.Dashboard.Models
{
    /// <summary>
    /// Request to create or update a personal task
    /// </summary>
    public class CreatePersonalTaskRequest
    {
        public string TaskName { get; set; } = string.Empty;
        public bool IsDone { get; set; }
        public DateTime? DueDateTime { get; set; }
        public int DisplayOrder { get; set; }
    }

    /// <summary>
    /// Response model for personal task
    /// </summary>
    public class PersonalTaskResponse
    {
        public Guid Id { get; set; }
        public string TaskName { get; set; } = string.Empty;
        public bool IsDone { get; set; }
        public DateTime? DueDateTime { get; set; }
        public int DisplayOrder { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }

    /// <summary>
    /// Request to get personal tasks
    /// </summary>
    public class GetPersonalTasksRequest
    {
        public bool? IsDone { get; set; }
    }
}
