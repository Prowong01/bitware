using BuildLah.Lead.Models;

namespace BuildLah.Lead.Models
{
    public class UpdateLeadActivityRequest
    {
        public Guid Id { get; set; }
        public string ActivityName { get; set; }
        public DateTime FollowUpDate { get; set; }
        public TimeSpan FollowUpTime { get; set; }
        public ActivityStatus Status { get; set; }
        public List<Guid> AttendeeIds { get; set; } = new List<Guid>();
        public string ActivityLocation { get; set; }
        public string Notes { get; set; }
    }
}