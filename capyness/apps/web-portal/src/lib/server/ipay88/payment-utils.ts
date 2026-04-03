import crypto from 'crypto';
import type { IPay88Response } from '../models/ipay88-model';
import dotenv from 'dotenv';

dotenv.config();

/** Validate required environment variables */
function validateEnvVars() {
	if (!process.env.IPAY88_MERCHANT_KEY) {
		throw new Error('IPAY88_MERCHANT_KEY environment variable is required');
	}
	if (!process.env.IPAY88_MERCHANT_CODE) {
		throw new Error('IPAY88_MERCHANT_CODE environment variable is required');
	}
}

/** Generate request signature for payment submission */
export function generateRequestSignature(
	refNo: string,
	amount: string,
	currency = 'MYR',
	xfield1 = ''
) {
	// Validate inputs
	if (!refNo || !amount) {
		throw new Error('refNo and amount are required');
	}

	// Validate environment variables
	validateEnvVars();

	const cleanAmount = amount.replace(/[.,]/g, '');
	const data = process.env.IPAY88_MERCHANT_KEY! + process.env.IPAY88_MERCHANT_CODE! + refNo + cleanAmount + currency + xfield1;
	const signature = crypto
		.createHmac('sha512', process.env.IPAY88_MERCHANT_KEY!)
		.update(data)
		.digest('hex');

	// Log signature details for debugging
	console.log('iPay88 Request Signature (v1.6.4.4):', {
		signatureType: 'HMACSHA512',
		data: data,
		signature: signature
	});

	return signature;
}

/** Verify response signature from iPay88 callback */
export function verifyResponseSignature(payload: IPay88Response) {
	// Validate inputs
	if (!payload || typeof payload !== 'object') {
		throw new Error('Invalid payload provided');
	}

	const requiredFields = [
		'MerchantCode',
		'PaymentId',
		'RefNo',
		'Amount',
		'Currency',
		'Status',
		'Signature'
	];
	for (const field of requiredFields) {
		if (!payload[field as keyof IPay88Response]) {
			throw new Error(`Missing required field: ${field}`);
		}
	}

	// Validate environment variables
	validateEnvVars();

	const cleanAmount = payload.Amount.replace(/[.,]/g, '');
	const data =
    process.env.IPAY88_MERCHANT_KEY! +
		payload.MerchantCode +
		payload.PaymentId +
		payload.RefNo +
		cleanAmount +
		payload.Currency +
		payload.Status;
	const expected = crypto
		.createHmac('sha512', process.env.IPAY88_MERCHANT_KEY!)
		.update(data)
		.digest('hex')
		.toLowerCase();

	// Log signature verification details for debugging
	console.log('iPay88 Response Signature Verification (v1.6.4.4):', {
		signatureType: 'HMACSHA512',
		data: data,
		expected: expected,
		received: payload.Signature.toLowerCase(),
		isValid: expected === payload.Signature.toLowerCase()
	});

	return expected === payload.Signature.toLowerCase();
}
