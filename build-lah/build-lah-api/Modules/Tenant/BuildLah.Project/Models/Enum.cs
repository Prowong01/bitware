using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Models
{
    public enum DocumentType
    {
        Document = 1,
        Images = 2,
    }

    public enum DocumentCategory
    {
        Drawings = 1,
        MaterialsAndFinishes = 2,
        FittingsAndLooseFurnitures = 3,
        ConstructionProgress = 4,
    }
    public enum ProjectStatus
    {
        Ongoing = 1,
        Completed = 2
    }

    public enum QuotationStatus
    {
        Draft = 1,
        Submitted = 2,
        Approved = 3, // TEMPORARY: For testing only - remove after testing
    }

    /// <summary>
    /// Unified invoice status for both client invoices and vendor invoices
    /// </summary>
    public enum InvoiceStatus
    {
        Draft = 1,
        Issued = 2,
        PartiallyPaid = 3,
        FullyPaid = 4,
        Voided = 5
    }

    public enum PaymentMethod
    {
        Cash = 1,
        BankTransfer = 2,
        Cheque = 3,
        CreditCard = 4,
        OnlineBanking = 5,
        Other = 6
    }

    public enum VarianceStatus
    {
        Draft = 1,
        Submitted = 2,
        Approved = 3,
        Rejected = 4,
        Voided = 5
    }

    /// <summary>
    /// Payment stage status for Statement of Account and dashboards
    /// </summary>
    public enum PaymentStageStatus
    {
        NotDue = 1,
        Due = 2,
        Overdue = 3,
        PartiallyPaid = 4,
        Paid = 5
    }

    /// <summary>
    /// Budget status for comparing vendor quotes against budgeted costs
    /// </summary>
    public enum BudgetStatus
    {
        NotAvailable = 0,
        WithinBudget = 1,
        OverBudget = 2
    }

    public enum ProjectTimelineCategory
    {
        Design = 1,
        HackingAndDismantling = 2,
        WetWorks = 3,
        FitOutWorks = 4,
        JoineryWorks = 5,
        LandscapingWorks = 6,
        FinalInstallation = 7,
        DefectsRectification = 8,
        Handover = 9,
        Deliveries = 10
    }

    public enum ProjectTimelineStatus
    {
        NotStarted = 1,
        InProgress = 2,
        Completed = 3
    }

    public enum ProjectPaymentTimelineStatus
    {
        NotDue = 1,
        Due = 2,
        Overdue = 3,
        PartiallyPaid = 4,
        Paid = 5
    }

    public enum FormStatus
    {
        Draft = 1,
        Submitted = 2
    }

    public enum ProjectFormType
    {
        WarrantyForm = 1,
        HandoverForm = 2,
        SiteUpdateForm = 3,
        DefectChecklistForm = 4
    }

    public enum DefectChecklistItemStatus
    {
        InProgress = 1,
        Completed = 2
    }
}
