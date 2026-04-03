/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseListingResponseModel } from '$lib/server/models/base-model';
import type { BaseListingRequestModel } from '$lib/server/models/base-model';
import { ApiResponse } from '$lib/server/response/api-response';
import type { PaymentModel } from '@db/models/payment-model';
import { users } from '@db/schema/user';
import { clients } from '@db/schema/client';
import { eq } from 'drizzle-orm';
import { getBasePaymentQuery } from '@db/operations/payment-operation';
import { and } from 'drizzle-orm';
import { desc } from 'drizzle-orm';
import { handleResponse } from '$lib/server/utils/response-handler';
import { resolvePaymentMethodName } from '$lib/server/ipay88/payment-method-map';
import { payments } from '@db/schema';
import { packages } from '@db/schema';
import { sessionTypes } from '@db/schema';
import { UnauthorizedError } from '$lib/server/response/error';

export const POST = async (event) => {
    const body: BaseListingRequestModel = await event.request.json();
    const apiResponse = new ApiResponse<BaseListingResponseModel<PaymentModel>>();

    const clientId = event.params.id;

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    if (!clientId) {
        apiResponse.addError(new UnauthorizedError('Invalid client'));
        return handleResponse(apiResponse);
    }

    const conditions = [
        eq(users.isDeleted, false),
        eq(payments.clientId, clientId),
        eq(clients.userId, event.locals.user.id)
    ];

    let query: any = getBasePaymentQuery();
    query = query.where(and(...conditions));

    switch (body.orderBy) {
        case 'client':
            query = body.isOrderByDesc ? query.orderBy(desc(users.fullName)) : query.orderBy(users.fullName);
            break;
        case 'packageName':
            query = body.isOrderByDesc ? query.orderBy(desc(packages.name)) : query.orderBy(packages.name);
            break;
        case 'sessionTypeName':
            query = body.isOrderByDesc ? query.orderBy(desc(sessionTypes.name)) : query.orderBy(sessionTypes.name);
            break;
        case 'amount':
            query = body.isOrderByDesc ? query.orderBy(desc(payments.amount)) : query.orderBy(payments.amount);
            break;
        case 'paymentMethod':
            query = body.isOrderByDesc ? query.orderBy(desc(payments.paymentMethod)) : query.orderBy(payments.paymentMethod);
            break;
        case 'status':
            query = body.isOrderByDesc ? query.orderBy(desc(payments.status)) : query.orderBy(payments.status);
            break;
        case 'createdAt':
            query = body.isOrderByDesc ? query.orderBy(desc(payments.createdAt)) : query.orderBy(payments.createdAt);
            break;
        default:
            query = query.orderBy(desc(payments.createdAt));
            break;
    }

    const totalCountResult = await query.execute();
    const totalCount = totalCountResult.length;

    query = query
        .limit(body.take)
        .offset(body.skip);

    const queryResult = await query.execute();
    const paymentList: PaymentModel[] = queryResult.map((row: any) => ({
        id: row.id,
        clientId: row.clientId,
        client: row.client,                 
        packageId: row.packageId,
        package: row.packageName,           
        sessionTypeId: row.sessionTypeId,
        sessionTypeName: row.sessionTypeName,
        amount: row.amount,
        paymentMethod: resolvePaymentMethodName(row.paymentMethod),
        status: row.status,
        invoiceUrl: row.invoiceUrl,
        createdAt: row.createdAt
    }));

    apiResponse.setData(new BaseListingResponseModel<PaymentModel>(totalCount, body.skip, body.take, paymentList));

    return handleResponse(apiResponse);
}