import { and, desc, eq, isNotNull, sql, or } from 'drizzle-orm';
import { db } from '../';
import { clients, packages, payments, sessionTypes, users, type Payment } from '../schema';
import { nowMalaysiaUtc } from '../utils/date';

export const getBasePaymentQuery = () => {
    return db
        .select({
            id: payments.id,
            clientId: payments.clientId,
            client: users.fullName,
            packageId: payments.packageId,
            packageName: packages.name,
            sessionTypeId: packages.sessionTypeId,
            sessionTypeName: sessionTypes.name,
            amount: payments.amount,
            paymentMethod: payments.paymentMethod,
            status: payments.status,
            invoiceUrl: payments.invoiceUrl,
            ipay88Key: payments.ipay88Key,
            createdAt: payments.createdAt,
        })
        .from(payments)
        .leftJoin(clients, eq(payments.clientId, clients.id))
            .leftJoin(users, eq(clients.userId, users.id))
        .leftJoin(packages, eq(payments.packageId, packages.id))
            .leftJoin(sessionTypes, eq(packages.sessionTypeId, sessionTypes.id));
}

export const findPaymentByIpay88Key = async (ipay88Key: string) => {
    if (!ipay88Key) {
        return null;
    }

    const existingPayment = await db
        .select()
        .from(payments)
        .where(eq(payments.ipay88Key, ipay88Key))
        .limit(1);

    return existingPayment.length > 0 ? existingPayment[0] : null;
}

export const findPaymentByRefNo = async (refNo: string) => {
    if (!refNo) {
        return null;
    }

    // Sanitize refNo to prevent SQL injection in LIKE pattern
    // Escape special LIKE characters: %, _, \
    const sanitizedRefNo = refNo.replace(/[%_\\]/g, '\\$&');
    const likePattern = `${sanitizedRefNo}:%`;

    // Find payment where ipay88Key equals refNo (initial state) or starts with refNo: (after callback)
    const existingPayment = await db
        .select()
        .from(payments)
        .where(
            or(
                eq(payments.ipay88Key, refNo),
                sql`${payments.ipay88Key} LIKE ${likePattern}`
            )
        )
        .limit(1);

    return existingPayment.length > 0 ? existingPayment[0] : null;
}

// temp solution to proceed payment
export const addPayment = async (newPayment: Payment, tx: any = null) => {
    newPayment.createdAt = nowMalaysiaUtc();
    if (tx) {
        // If a transaction is provided, use it to insert the new payment
        await tx.insert(payments).values(newPayment);
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(payments).values(newPayment);
    }

    return newPayment;
}

export const updatePaymentInvoiceUrl = async (paymentId: string, invoiceUrl: string | null, bukkuInvoiceId?: string | null, tx: any = null) => {
    const updateData: { invoiceUrl: string | null; bukkuInvoiceId?: string | null } = { invoiceUrl };
    if (bukkuInvoiceId !== undefined) {
        updateData.bukkuInvoiceId = bukkuInvoiceId;
    }

    if (tx) {
        await tx.update(payments).set(updateData).where(eq(payments.id, paymentId));
    } else {
        await db.update(payments).set(updateData).where(eq(payments.id, paymentId));
    }
}

export const updatePaymentStatus = async (paymentId: string, status: string, ipay88Key: string | null = null, tx: any = null) => {
    const updateData: { status: string; ipay88Key?: string | null } = { status };
    if (ipay88Key !== null) {
        updateData.ipay88Key = ipay88Key;
    }

    if (tx) {
        await tx.update(payments).set(updateData).where(eq(payments.id, paymentId));
    } else {
        await db.update(payments).set(updateData).where(eq(payments.id, paymentId));
    }
}

export const getPaymentsByClientId = async (clientId: string) => {
    return await db
        .select()
        .from(payments)
        .where(eq(payments.clientId, clientId));
}

export const getLatestPaymentWithBukkuInvoiceId = async (clientId: string) => {
    const result = await db
        .select()
        .from(payments)
        .where(
            and(
                eq(payments.clientId, clientId),
                isNotNull(payments.bukkuInvoiceId)
            )
        )
        .orderBy(desc(payments.createdAt))
        .limit(1);

    return result.length > 0 ? result[0] : null;
}