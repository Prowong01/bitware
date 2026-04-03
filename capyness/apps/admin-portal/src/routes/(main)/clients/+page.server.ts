import type { ClientModel } from "@db/models/client-model";
import type { PageServerLoad } from "./$types";
import type { BaseListingResponseModel } from "$lib/server/models/base-model";
import { GetClientListingRequestModel } from "$lib/server/models/client-model";

export const load: PageServerLoad = async (event) => {
    const body: GetClientListingRequestModel = new GetClientListingRequestModel()
    body.orderBy = 'createdAt';
    body.isOrderByDesc = true;
    const response = await event.fetch("/api/v1/clients", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    })

    if (!response.ok) {
        throw new Error("Failed to fetch clients");
    }
    
    const data: BaseListingResponseModel<ClientModel> = await response.json();

    return {
        clients: data.data,
        totalCount: data.totalCount,
        skip: data.skip,
        take: data.take
    }
}