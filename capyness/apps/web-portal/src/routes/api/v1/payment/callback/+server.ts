import type { RequestHandler } from '@sveltejs/kit';
import { verifyResponseSignature } from '$lib/server/ipay88/payment-utils';
import { getPackagesById } from '@db/operations/package-operation';
import { addPayment, findPaymentByIpay88Key, findPaymentByRefNo, updatePaymentStatus } from '@db/operations/payment-operation';
import { addClientSessionCount } from '@db/operations/clientSession-operation';
import { updateClientPurchaseFlags } from '@db/operations/client-operation';
import { createPackageInvoice } from '$lib/server/bukku/invoice';
import crypto from 'crypto';
import type { Payment } from '@db/schema';
import dotenv from 'dotenv';

dotenv.config();

// Shared callback processing logic
async function processCallback(payload: Record<string, string>, request: Request): Promise<Response> {
	try {
		// Log the full payload for debugging
		console.log('iPay88 Callback received:', {
			payload,
			timestamp: new Date().toISOString()
		});
		
		// Detect request type based on headers
		const userAgent = request.headers.get('user-agent');
		const referer = request.headers.get('referer');
		const isBackendCallback = !userAgent || !referer;
		
		console.log('Callback type detected:', {
			isBackendCallback,
			userAgent: userAgent ? 'present' : 'missing',
			referer: referer ? 'present' : 'missing'
		});
		
		// Validate required fields
		const requiredFields = ['MerchantCode', 'PaymentId', 'RefNo', 'Amount', 'Currency', 'Status', 'Signature'];
		for (const field of requiredFields) {
			if (!payload[field]) {
				console.error(`Missing required field: ${field}`);
				if (isBackendCallback) {
					return new Response('Missing required field', { status: 400 });
				} else {
					return new Response(null, {
						status: 302,
						headers: { 'Location': '/purchase-success?status=failed' }
					});
				}
			}
		}
		
		// Validate SignatureType if present
		if (payload.SignatureType && payload.SignatureType !== 'HMACSHA512') {
			console.warn('Invalid SignatureType:', payload.SignatureType);
		}
		
		// Verify signature using HMAC-SHA512
		let isSignatureValid = false;
		try {
			isSignatureValid = verifyResponseSignature(payload as any);
			console.log('Signature verification result:', isSignatureValid);
		} catch (error) {
			console.error('Signature verification error:', error);
			isSignatureValid = false;
		}
		
		// Extract packageId and clientId from Xfield1
		// Xfield1 contains packageId and clientId combined with comma separator: "packageId,clientId"
		if (!payload.Xfield1) {
			console.error('Missing Xfield1:', payload.Xfield1);
			if (isBackendCallback) {
				return new Response('Missing Xfield1', { status: 400 });
			} else {
				return new Response(null, {
					status: 302,
					headers: { 'Location': '/purchase-success?status=failed' }
				});
			}
		}
		
		const xfield1Parts = payload.Xfield1.split(',');
		if (xfield1Parts.length !== 2) {
			console.error('Invalid Xfield1 format - expected "packageId,clientId":', payload.Xfield1);
			if (isBackendCallback) {
				return new Response('Invalid Xfield1 format', { status: 400 });
			} else {
				return new Response(null, {
					status: 302,
					headers: { 'Location': '/purchase-success?status=failed' }
				});
			}
		}
		
		const packageId = xfield1Parts[0];
		const clientId = xfield1Parts[1];
		
		console.log('Extracted from Xfield1:', { packageId, clientId });
		
		// Validate package exists
		const packageData = await getPackagesById(packageId);
		if (!packageData) {
			console.error('Package not found for packageId:', packageId);
			if (isBackendCallback) {
				return new Response('Package not found', { status: 400 });
			} else {
				return new Response(null, {
					status: 302,
					headers: { 'Location': '/purchase-success?status=failed' }
				});
			}
		}
		
		// Update payment record status
		if (clientId) {
			const transId = payload.TransId;
			const refNo = payload.RefNo;
			
			// Find existing payment by RefNo (should have been created when payment flow started)
			let existingPayment: Payment | null = await findPaymentByRefNo(refNo);
			
			if (!existingPayment) {
				// Fallback: check by ipay88Key if callback already processed this
				const ipay88Key = transId ? `${refNo}:${transId}` : null;
				if (ipay88Key) {
					existingPayment = await findPaymentByIpay88Key(ipay88Key);
					if (existingPayment) {
						console.warn('Duplicate iPay88 callback detected. Payment already processed.', {
							ipay88Key,
							existingPaymentId: existingPayment.id,
							existingPaymentStatus: existingPayment.status
						});
					}
				}
			}

			if (existingPayment) {
				// Update existing payment status
				const paymentStatus = payload.Status === '1' && isSignatureValid ? 'paid' : 'failed';
				const ipay88Key = transId ? `${refNo}:${transId}` : existingPayment.ipay88Key;

				try {
					await updatePaymentStatus(existingPayment.id, paymentStatus, ipay88Key);
					console.log('Payment record updated:', {
						paymentId: existingPayment.id,
						status: paymentStatus,
						refNo: refNo
					});

					// Process payment completion logic if status is 'paid'
					if (paymentStatus === 'paid') {
						const sessionTypeId = packageData.sessionTypeId;
						const sessionCount = Number(packageData.sessionCount ?? 0);

						if (sessionTypeId && sessionCount > 0) {
							try {
								await addClientSessionCount(clientId, sessionTypeId, sessionCount);
							} catch (error) {
								console.error('Error adding client session count after payment:', error);
							}
						}

						// Update purchase flags if package is one-time purchase
						try {
							const isMentalHealthScreening = packageData.isMentalHealthScreening ?? false;
							const isFirstTrial = packageData.isFirstTrial ?? false;
							if (isMentalHealthScreening || isFirstTrial) {
								await updateClientPurchaseFlags(clientId, isMentalHealthScreening, isFirstTrial);
							}
						} catch (error) {
							console.error('Error updating client purchase flags after payment:', error);
						}

						// Create invoice only if it doesn't exist
						if (!existingPayment.invoiceUrl) {
							try {
								await createPackageInvoice({
									clientId,
									packageId,
									paymentId: existingPayment.id,
									packageData
								});
							} catch (error) {
								console.error('Error creating Bukku invoice:', error);
							}
						} else {
							console.log('Invoice already exists for payment:', {
								paymentId: existingPayment.id,
								invoiceUrl: existingPayment.invoiceUrl
							});
						}
					}
				} catch (error) {
					console.error('Error updating payment record:', error);
				}
			} else {
				// Fallback: create payment if it doesn't exist (for legacy/compatibility)
				console.warn('Payment not found for RefNo:', refNo, '- creating new payment as fallback');
				const paymentStatus = payload.Status === '1' && isSignatureValid ? 'paid' : 'failed';

				// Parse amount for MySQL: remove commas and ensure proper decimal format
				const rawAmount = payload.Amount.replace(/,/g, '');
				const parsedAmount = parseFloat(rawAmount);
				if (isNaN(parsedAmount)) {
					throw new Error(`Invalid amount format: ${payload.Amount}`);
				}
				const mysqlAmount = parsedAmount.toFixed(2);

				const ipay88Key = transId ? `${refNo}:${transId}` : refNo;

				const payment: Payment = {
					id: crypto.randomUUID(),
					clientId: clientId,
					packageId: packageId,
					amount: mysqlAmount,
					paymentMethod: payload.PaymentId,
					status: paymentStatus,
					invoiceUrl: null,
					bukkuInvoiceId: null,
					ipay88Key,
					createdAt: new Date() // Will be set to Malaysian time by addPayment()
				};
				
				try {
					await addPayment(payment);
					console.log('Payment record created (fallback):', {
						paymentId: payment.id,
						status: paymentStatus,
						amount: mysqlAmount
					});

					if (paymentStatus === 'paid') {
						const sessionTypeId = packageData.sessionTypeId;
						const sessionCount = Number(packageData.sessionCount ?? 0);

						if (sessionTypeId && sessionCount > 0) {
							try {
								await addClientSessionCount(clientId, sessionTypeId, sessionCount);
							} catch (error) {
								console.error('Error adding client session count after payment:', error);
							}
						}

						try {
							const isMentalHealthScreening = packageData.isMentalHealthScreening ?? false;
							const isFirstTrial = packageData.isFirstTrial ?? false;
							if (isMentalHealthScreening || isFirstTrial) {
								await updateClientPurchaseFlags(clientId, isMentalHealthScreening, isFirstTrial);
							}
						} catch (error) {
							console.error('Error updating client purchase flags after payment:', error);
						}

						// Create invoice only if it doesn't exist
						if (!payment.invoiceUrl) {
							try {
								await createPackageInvoice({
									clientId,
									packageId,
									paymentId: payment.id,
									packageData
								});
							} catch (error) {
								console.error('Error creating Bukku invoice:', error);
							}
						} else {
							console.log('Invoice already exists for payment:', {
								paymentId: payment.id,
								invoiceUrl: payment.invoiceUrl
							});
						}
					}
				} catch (error) {
					console.error('Error creating payment record (fallback):', error);
				}
			}
		} else {
			console.warn('Cannot determine clientId for payment update');
		}
		
		// Determine final status for response
		const finalStatus = payload.Status === '1' && isSignatureValid ? 'success' : 'failed';
		
		// Respond based on callback type
		if (isBackendCallback) {
			// BackendURL - return "RECEIVEOK" exactly
			console.log('Responding to BackendURL with RECEIVEOK');
			return new Response("RECEIVEOK", {
				status: 200,
				headers: { 'Content-Type': 'text/plain' }
			});
		} else {
			// ResponseURL - redirect to purchase-success page
			console.log('Redirecting to purchase-success with status:', finalStatus);
			return new Response(null, {
				status: 302,
				headers: { 'Location': `/purchase-success?status=${finalStatus}` }
			});
		}
		
	} catch (error) {
		console.error('iPay88 Callback error:', error);
		
		// For any unexpected errors, respond appropriately
		const userAgent = request.headers.get('user-agent');
		const referer = request.headers.get('referer');
		const isBackendCallback = !userAgent || !referer;
		
		if (isBackendCallback) {
			return new Response('Internal server error', { status: 500 });
		} else {
			return new Response(null, {
				status: 302,
				headers: { 'Location': '/purchase-success?status=failed' }
			});
		}
	}
}

export const POST: RequestHandler = async ({ request, locals }: any) => {
	try {
		// Parse POST data from iPay88
		const formData = await request.formData();
		
		// Convert FormData to plain object
		const payload: Record<string, string> = {};
		for (const [key, value] of formData.entries()) {
			payload[key] = value.toString();
		}
		
		return await processCallback(payload, request);
	} catch (error) {
		console.error('iPay88 POST Callback error:', error);
		
		// For any unexpected errors, respond appropriately
		const userAgent = request.headers.get('user-agent');
		const referer = request.headers.get('referer');
		const isBackendCallback = !userAgent || !referer;
		
		if (isBackendCallback) {
			return new Response('Internal server error', { status: 500 });
		} else {
			return new Response(null, {
				status: 302,
				headers: { 'Location': '/purchase-success?status=failed' }
			});
		}
	}
};

export const GET: RequestHandler = async ({ request, url }: any) => {
	try {
		// Parse GET data from iPay88 (query parameters)
		const payload: Record<string, string> = {};
		for (const [key, value] of url.searchParams.entries()) {
			payload[key] = value.toString();
		}
		
		return await processCallback(payload, request);
	} catch (error) {
		console.error('iPay88 GET Callback error:', error);
		
		// For any unexpected errors, respond appropriately
		const userAgent = request.headers.get('user-agent');
		const referer = request.headers.get('referer');
		const isBackendCallback = !userAgent || !referer;
		
		if (isBackendCallback) {
			return new Response('Internal server error', { status: 500 });
		} else {
			return new Response(null, {
				status: 302,
				headers: { 'Location': '/purchase-success?status=failed' }
			});
		}
	}
};
