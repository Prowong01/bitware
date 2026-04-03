namespace BuildLah.Dashboard.Settings
{
    /// <summary>
    /// Configuration settings for dashboard features
    /// </summary>
    public class DashboardSettings
    {
        /// <summary>
        /// Maximum number of assigned tasks to return in dashboard
        /// </summary>
        public int MaxAssignedTasks { get; set; } = 50;

        /// <summary>
        /// Maximum number of active projects to return in dashboard
        /// </summary>
        public int MaxActiveProjects { get; set; } = 10;

        /// <summary>
        /// Maximum number of notifications to return per request
        /// </summary>
        public int MaxNotifications { get; set; } = 100;
    }
}
