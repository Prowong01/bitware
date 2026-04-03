import { createInvoice } from '$lib/server/bukku/bukku';
import type { BukkuInvoiceModel } from '$lib/server/bukku/model';
import { getClientById } from '@db/operations/client-operation';
import { updatePaymentInvoiceUrl } from '@db/operations/payment-operation';
import { db } from '@db';
import { clients, packages, sessionTypes, users } from '@db/schema';
import { eq } from 'drizzle-orm';
import { formatMalaysia } from '@db/utils/date';
import { getPackagesById } from '@db/operations/package-operation';

interface CreatePackageInvoiceOptions {
	clientId: string;
	packageId: string;
	paymentId: string;
	packageData?: Awaited<ReturnType<typeof getPackagesById>> | null;
}

export const createPackageInvoice = async ({
	clientId,
	packageId,
	paymentId,
	packageData
}: CreatePackageInvoiceOptions): Promise<string | null> => {
	const pkg = packageData ?? (await getPackagesById(packageId));

	if (!pkg) {
		throw new Error(`Package not found for id ${packageId}`);
	}

	const packagePrice = Number(pkg.price ?? 0);
	if (packagePrice <= 0) {
		return null;
	}

	const clientData = await getClientById(clientId);
	if (!clientData) {
		console.error('Client not found for invoice creation:', clientId);
		return null;
	}

	const clientWithUser = await db
		.select({
			userId: clients.userId,
			bukkuContactId: users.bukkuContactId,
			userName: users.fullName,
			userEmail: users.email,
			userPhone: users.phoneNumber
		})
		.from(clients)
		.leftJoin(users, eq(clients.userId, users.id))
		.where(eq(clients.id, clientId))
		.limit(1);

	if (clientWithUser.length === 0) {
		console.warn('Client not found, skipping invoice creation');
		return null;
	}

	const clientInfo = clientWithUser[0];

	// Throw error if no Bukku contact ID exists
	if (!clientInfo.bukkuContactId) {
		throw new Error(`Client ${clientId} does not have a Bukku contact ID. Please ensure the client has a Bukku contact before creating an invoice.`);
	}

	const packageWithSessionType = await db
		.select({
			packageName: packages.name,
			packageDescription: packages.description,
			packagePrice: packages.price,
			sessionTypeName: sessionTypes.name
		})
		.from(packages)
		.leftJoin(sessionTypes, eq(packages.sessionTypeId, sessionTypes.id))
		.where(eq(packages.id, packageId))
		.limit(1);

	if (packageWithSessionType.length === 0) {
		console.error('Package with session type not found:', packageId);
		return null;
	}

	const pkgInfo = packageWithSessionType[0];
	const packagePriceWithSession = Number(pkgInfo.packagePrice ?? 0);

	const sessionTypeName = pkgInfo.sessionTypeName ?? '';
	const isAssessment = sessionTypeName.toLowerCase().includes('assessment');
	const productId = isAssessment
		? parseInt(process.env.BUKKU_ASSESSMENT_PRODUCT_CODE || '0')
		: parseInt(process.env.BUKKU_THERAPY_PRODUCT_CODE || '0');
	const productName = isAssessment ? 'ASSESSMENT' : 'THERAPY';

	const invoice: BukkuInvoiceModel = {
		payment_mode: 'credit',
		contact_id: parseInt(clientInfo.bukkuContactId!, 10),
		contact_name: clientInfo.userName || '',
		show_shipping: false,
		number2: clientData.therapist || undefined,
		date: formatMalaysia(new Date(), 'yyyy-MM-dd'),
		currency_code: 'MYR',
		currency_symbol: 'RM',
		exchange_rate: 1,
		tax_mode: 'exclusive',
		form_items: [
			{
				account_id: 20,
				account_name: 'Sales Income',
				account_code: '5000',
				description: `${sessionTypeName || ''}-${pkgInfo.packageName || ''}`,
				product_id: productId,
				product_name: productName,
				product_unit_label: 'unit',
				quantity: 1,
				unit_price: packagePriceWithSession,
				amount: packagePriceWithSession,
				discount_amount: 0,
				tax_amount: 0,
				net_amount: packagePriceWithSession,
				base_quantity: 1,
				base_product_unit_label: 'unit'
			}
		],
		rounding_on: true,
		rounding_amount: 0,
		remarks:
			'1. All cheques should be crossed and made payable to CAPYNESS PSYCHOLOGY SDN BHD.\n2. RHB Bank Berhad, Account No.:21258100050270',
		description: null,
		amount: packagePriceWithSession,
		balance: packagePriceWithSession,
		status: 'ready',
		type: 'sale_invoice',
		term_items: [
			{
				term_id: 1,
				payment_due: '100%',
				description: null
			}
		]
	};

	const invoiceResponse = await createInvoice(invoice);
	const shortLink = invoiceResponse.transaction.short_link ?? null;
	const bukkuInvoiceId = invoiceResponse.transaction.id?.toString() ?? null;

	if (shortLink || bukkuInvoiceId) {
		await updatePaymentInvoiceUrl(paymentId, shortLink, bukkuInvoiceId);
	} else {
		console.warn('Bukku invoice response missing short link and ID for payment', paymentId);
	}

	return shortLink;
};


