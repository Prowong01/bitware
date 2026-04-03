export class BaseListingRequestModel {
    skip: number;
    take: number;
    orderBy?: string;
    isOrderByDesc: boolean;

    constructor(skip: number = 0, take: number = 10, isOrderByDesc: boolean = true) {
        this.skip = skip;
        this.take = take;
        this.isOrderByDesc = isOrderByDesc;
    }
}

export class BaseListingResponseModel<T> {
    totalCount: number;
    skip: number;
    take: number;
    data: T[];

    constructor(totalCount: number, skip: number, take: number, data: T[]) {
        this.totalCount = totalCount;
        this.skip = skip;
        this.take = take;
        this.data = data;
    }
}