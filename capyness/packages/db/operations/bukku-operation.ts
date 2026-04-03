import dotenv from 'dotenv';

dotenv.config();

const BUKKU_API_URL = process.env.BUKKU_API_URL || '';
const BUKKU_AUTH_TOKEN = process.env.BUKKU_AUTH_TOKEN || '';
const BUKKU_SUB_DOMAIN = process.env.BUKKU_SUB_DOMAIN || '';

/**
 * Update an invoice's reference number (number2) in Bukku
 * API Docs: https://developers.bukku.my/#tag/Invoice/paths/~1sales~1invoices~1%7BtransactionId%7D/put
 */
export async function updateInvoiceReference(
	transactionId: string,
	referenceNumber: string
): Promise<void> {
	const url = `${BUKKU_API_URL}/sales/invoices/${transactionId}`;
	const body = { number2: referenceNumber.substring(0, 50) };

	const response = await fetch(url, {
		method: 'PUT',
		headers: {
			'Authorization': `Bearer ${BUKKU_AUTH_TOKEN}`,
			'Content-Type': 'application/json',
			'Company-Subdomain': BUKKU_SUB_DOMAIN,
			'Accept': 'application/json'
		},
		body: JSON.stringify(body)
	});

	if (!response.ok) {
		const responseText = await response.text();
		console.error('[Bukku API] Error Response:', response.status, response.statusText);
		console.error('[Bukku API] Error Body:', responseText);
		throw new Error(`Failed to update invoice reference: ${response.status} ${response.statusText} - ${responseText}`);
	}
}
