namespace BuildLah.Project.Models
{
    public class PaymentTermSettings
    {
        /// <summary>
        /// Maximum number of stages allowed per payment term
        /// Default: 10
        /// </summary>
        public int MaxStagesPerTerm { get; set; } = 10;

        /// <summary>
        /// Maximum length of payment details text for each stage
        /// Default: 2500 characters
        /// </summary>
        public int MaxMilestoneLength { get; set; } = 2500;

        /// <summary>
        /// Budget cost percentage used to calculate budgeted cost from quotation value
        /// Formula: Budgeted Cost = Quotation Value × Budget Cost Percentage
        /// Default: 0.70 (70%)
        /// Used in Profit Margin Summary for budget variance tracking
        /// Configurable via Admin Settings
        /// </summary>
        public decimal BudgetCostPercentage { get; set; } = 0.70m;
    }
}
