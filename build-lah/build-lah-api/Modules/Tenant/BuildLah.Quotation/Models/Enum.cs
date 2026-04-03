using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Lead.Models
{
    public enum LeadSource
    {
        [Display(Name = "Advertisement")]
        Advertisement = 1,
        [Display(Name = "Text-In")]
        TextIn = 2,
        [Display(Name = "Referral")]
        Referral = 3,
        [Display(Name = "Atap")]
        Atap = 4,
        [Display(Name = "Qanvast")]
        Qanvast = 5
    }

    public enum LeadStatus
    {
        [Display(Name = "Awaiting Reply")]
        AwaitingReply = 1,
        [Display(Name = "Awaiting Meeting")]
        AwaitingMeeting = 2,
        [Display(Name = "Doing Proposal")]
        DoingProposal = 3,
        [Display(Name = "Proposal Done")]
        ProposalDone = 4,
        [Display(Name = "In Negotiation")]
        InNegotiation = 5,
        [Display(Name = "Dropped Lead")]
        DroppedLead = 6,
        [Display(Name = "Project Closed")]
        ProjectClosed = 7,
        [Display(Name = "Project Not Closed")]
        ProjectNotClosed = 8,
    }

    public enum PropertyType
    {
        [Display(Name = "Condominium")]
        Condominium = 1,

        [Display(Name = "Terrace")]
        Terrace = 2,

        [Display(Name = "Semi-Detached")]
        SemiDetached = 3,

        [Display(Name = "Bungalow")]
        Bungalow = 4,

        [Display(Name = "Others")]
        Others = 5,
    }

    public enum ActivityStatus
    {
        [Display(Name = "Scheduled")]
        Scheduled = 1,

        [Display(Name = "In Progress")]
        InProgress = 2,

        [Display(Name = "Completed")]
        Completed = 3,

        [Display(Name = "Cancelled")]
        Cancelled = 4,

        [Display(Name = "Postponed")]
        Postponed = 5,
    }
}
