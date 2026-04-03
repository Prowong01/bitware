using BuildLah.Lead.Models;

namespace BuildLah.Lead.Models
{
    public class GetLeadActivitiesResponse
    {
        public Guid Id { get; set; }

        // Core display fields
        public DateTime Date { get; set; }
        public string ActivityName { get; set; }
        public ActivityStatus Status { get; set; }

        // Attendees
        public List<AttendeeResponse> Attendees { get; set; } = new List<AttendeeResponse>();
    }
}