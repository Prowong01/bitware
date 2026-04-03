import { TagColor } from '../ui/enum';
import { TableTagModel } from '../ui/table';

export enum LeadSource {
	Advertisement = 1,
	TextIn = 2,
	Referral = 3,
	Atap = 4,
	Qanvast = 5,
}

export const LeadSourceDescription = {
	[LeadSource.Advertisement]: 'Advertisement',
	[LeadSource.TextIn]: 'Text-In',
	[LeadSource.Referral]: 'Referral',
	[LeadSource.Atap]: 'Atap',
	[LeadSource.Qanvast]: 'Qanvast',
};

export enum PropertyType {
	Condominium = 1,
	Terrace = 2,
	SemiDetached = 3,
	Bungalow = 4,
	Others = 5,
}

export const PropertyTypeDescription = {
	[PropertyType.Condominium]: 'Condominium',
	[PropertyType.Terrace]: 'Terrace',
	[PropertyType.SemiDetached]: 'Semi-Detached',
	[PropertyType.Bungalow]: 'Bungalow',
	[PropertyType.Others]: 'Others',
};

export enum LeadStatus {
	AwaitingReply = 1,
	AwaitingMeeting = 2,
	DoingProposal = 3,
	ProposalDone = 4,
	InNegotiation = 5,
	DroppedLead = 6,
	ProjectClosed = 7,
	ProjectNotClosed = 8,
}

export const LeadStatusDescription = {
	[LeadStatus.AwaitingReply]: 'Awaiting Reply',
	[LeadStatus.AwaitingMeeting]: 'Awaiting Meeting',
	[LeadStatus.DoingProposal]: 'Doing Proposal',
	[LeadStatus.ProposalDone]: 'Proposal Done',
	[LeadStatus.InNegotiation]: 'In Negotiation',
	[LeadStatus.DroppedLead]: 'Dropped Lead',
	[LeadStatus.ProjectClosed]: 'Project Closed',
	[LeadStatus.ProjectNotClosed]: 'Project Not Closed',
};

export const LeadStatusColorMapping: TableTagModel[] = [
	{ label: LeadStatusDescription[LeadStatus.AwaitingMeeting], color: TagColor.tiffany },
	{ label: LeadStatusDescription[LeadStatus.AwaitingReply], color: TagColor.purple },
	{ label: LeadStatusDescription[LeadStatus.DoingProposal], color: TagColor.orange },
	{ label: LeadStatusDescription[LeadStatus.DroppedLead], color: TagColor.red },
	{ label: LeadStatusDescription[LeadStatus.InNegotiation], color: TagColor.purple },
	{ label: LeadStatusDescription[LeadStatus.ProjectClosed], color: TagColor.grey },
	{ label: LeadStatusDescription[LeadStatus.ProjectNotClosed], color: TagColor.orange },
	{ label: LeadStatusDescription[LeadStatus.ProposalDone], color: TagColor.green },
];

export enum ActivityStatus {
	Scheduled = 1,
	InProgress = 2,
	Completed = 3,
	Cancelled = 4,
	Postponed = 5,
}

export const ActivityStatusDescription = {
	[ActivityStatus.Scheduled]: 'Scheduled',
	[ActivityStatus.InProgress]: 'In Progress',
	[ActivityStatus.Completed]: 'Completed',
	[ActivityStatus.Cancelled]: 'Cancelled',
	[ActivityStatus.Postponed]: 'Postponed',
};

export const ActivityStatusColorMapping: TableTagModel[] = [
	{ label: ActivityStatusDescription[ActivityStatus.Cancelled], color: TagColor.red },
	{ label: ActivityStatusDescription[ActivityStatus.Completed], color: TagColor.green },
	{ label: ActivityStatusDescription[ActivityStatus.InProgress], color: TagColor.orange },
	{ label: ActivityStatusDescription[ActivityStatus.Postponed], color: TagColor.purple },
	{ label: ActivityStatusDescription[ActivityStatus.Scheduled], color: TagColor.blue },
];
