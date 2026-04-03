import { BaseListingRequestModel } from "./base-model";

export class GetBookingListingRequestModel extends BaseListingRequestModel {
    therapistId?: string;
    status?: 'Upcoming' | 'Today';
    startDate?: Date;
    endDate?: Date;
    minStartTime?: Date;
}