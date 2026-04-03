import { BaseListingRequestModel } from "./base-model";

export class GetBookingListingRequestModel extends BaseListingRequestModel {
    therapistId?: string;
    status?: 'All' | 'Upcoming' | 'Past';
    startDate?: Date;
    endDate?: Date;
}