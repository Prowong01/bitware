using BuildLah.Lead.Models;
using BuildLah.Attachment.Dtos;

namespace BuildLah.Lead.Models
{
    public class GetLeadActivityResponse
    {
        public Guid Id { get; set; }
        public Guid LeadId { get; set; }
        public string ActivityName { get; set; }
        public ActivityStatus Status { get; set; }
        public DateTime FollowUpDate { get; set; }
        public TimeSpan FollowUpTime { get; set; }
        public List<AttendeeResponse> Attendees { get; set; } = new List<AttendeeResponse>();
        public string ActivityLocation { get; set; }
        public string Notes { get; set; }
        public List<AttachmentResponse> Photos { get; set; }
        public List<AttachmentResponse> Documents { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}