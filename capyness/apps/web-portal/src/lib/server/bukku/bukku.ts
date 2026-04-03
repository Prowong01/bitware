import dotenv from 'dotenv';
import { BukkuContactEntityType, BukkuContactTypes, BukkuRegNoType } from './enum';
import type { BukkuContactModel, BukkuContactResponse, BukkuContactResponseList, BukkuInvoiceModel, BukkuInvoiceResponse } from './model';
import { formatPhoneNumberWithoutPlus } from '$lib/utils';

dotenv.config();

// Configuration from environment variables
const BUKKU_API_URL = process.env.BUKKU_API_URL || '';
const BUKKU_AUTH_TOKEN = process.env.BUKKU_AUTH_TOKEN || '';
const BUKKU_SUB_DOMAIN = process.env.BUKKU_SUB_DOMAIN || '';

/**
 * Create a contact in Bukku
 */
export async function createContact(
	name: string,
	email: string,
	phone: string,
    ic: string,
	nationality: string
): Promise<BukkuContactResponse> {
    const model: BukkuContactModel = {
        legal_name: name,
        email: email,
        phone_no: formatPhoneNumberWithoutPlus(phone) || phone || '',
        entity_type: nationality === 'Malaysian' ? BukkuContactEntityType.MALAYSIAN_INDIVIDUAL : BukkuContactEntityType.FOREIGN_INDIVIDUAL,
        types: [BukkuContactTypes.customer],
        reg_no_type: nationality === 'Malaysian' ? BukkuRegNoType.NRIC : BukkuRegNoType.PASSPORT,
        reg_no: ic ? ic.replace(/-/g, '') : '',
    }

	const response = await fetch(`${BUKKU_API_URL}/contacts`, {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${BUKKU_AUTH_TOKEN}`,
			'Content-Type': 'application/json',
			'Company-Subdomain': BUKKU_SUB_DOMAIN,
            'Accept': 'application/json'
		},
		body: JSON.stringify(model)
	});

	if (!response.ok) {
        const responseText = await response.text();
		console.log('Bukku API Error Response:', responseText);
		throw new Error(`Failed to create contact: ${response.status} ${response.statusText} - ${responseText}`);
	}

	return await response.json() as BukkuContactResponse;
}

export async function getContactById(id: string): Promise<BukkuContactResponse> {
	const response = await fetch(`${BUKKU_API_URL}/contacts/${id}`, {
		method: 'GET',
		headers: {
			'Authorization': `Bearer ${BUKKU_AUTH_TOKEN}`,
			'Content-Type': 'application/json',
			'Company-Subdomain': BUKKU_SUB_DOMAIN,
			'Accept': 'application/json'
		}
	});

	if (!response.ok) {
		const responseText = await response.text();
		console.log('Bukku API Error Response:', responseText);
		throw new Error(`Failed to get contact: ${response.status} ${response.statusText} - ${responseText}`);
	}

	return await response.json() as BukkuContactResponse;
}

export async function getContacts(search: string): Promise<BukkuContactResponseList> {
	const response = await fetch(`${BUKKU_API_URL}/contacts${ search ? '?search=' + search : '' }`, {
		method: 'GET',
		headers: {
			'Authorization': `Bearer ${BUKKU_AUTH_TOKEN}`,
			'Content-Type': 'application/json',
			'Company-Subdomain': BUKKU_SUB_DOMAIN,
			'Accept': 'application/json'
		}
	});

	if (!response.ok) {
		const responseText = await response.text();
		console.log('Bukku API Error Response:', responseText);
		throw new Error(`Failed to get contacts: ${response.status} ${response.statusText} - ${responseText}`);
	}

	return await response.json() as BukkuContactResponseList;
}

/**
 * Create an invoice in Bukku
 */
export async function createInvoice(
	invoice: BukkuInvoiceModel
): Promise<BukkuInvoiceResponse> {
	const response = await fetch(`${BUKKU_API_URL}/sales/invoices`, {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${BUKKU_AUTH_TOKEN}`,
			'Content-Type': 'application/json',
			'Company-Subdomain': BUKKU_SUB_DOMAIN,
			'Accept': 'application/json'
		},
		body: JSON.stringify(invoice)
	});

	if (!response.ok) {
		const responseText = await response.text();
		console.log('Bukku API Error Response:', responseText);
		throw new Error(`Failed to create invoice: ${response.status} ${response.statusText} - ${responseText}`);
	}

	return await response.json() as BukkuInvoiceResponse;
}