import type { BaseListingResponseModel } from "$lib/server/models/base-model";
import { BaseListingRequestModel } from "$lib/server/models/base-model";
import type { PageServerLoad } from "./$types";
import type { PaymentModel } from "@db/models/payment-model";

export const load: PageServerLoad = async (event) => {
    const body: BaseListingRequestModel = new BaseListingRequestModel()
    body.orderBy = 'createdAt';
    body.isOrderByDesc = true;
    const response = await event.fetch("/api/v1/payments", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    })

    if (!response.ok) {
        throw new Error("Failed to fetch clients");
    }
    
    const data: BaseListingResponseModel<PaymentModel> = await response.json();

    return {
        payments: data.data,
        totalCount: data.totalCount,
        skip: data.skip,
        take: data.take
    }
}