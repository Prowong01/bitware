using BuildLah.Lead.Models;

namespace BuildLah.Lead.Models
{
    public class CreateLeadActivityRequest
    {
        public string ActivityName { get; set; }
        public DateTime ActivityDate { get; set; }
        public TimeSpan ActivityTime { get; set; }
        public ActivityStatus Status { get; set; } = ActivityStatus.Scheduled;
        public List<Guid> AttendeeIds { get; set; } = new List<Guid>();
        public string ActivityLocation { get; set; }
        public string ActivitySummaryLog { get; set; }
    }
}