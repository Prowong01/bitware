import { generateRequestSignature } from '$lib/server/ipay88/payment-utils';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { getClientByUserId } from '@db/operations/client-operation';
import { getPackagesById } from '@db/operations/package-operation';
import { addPayment } from '@db/operations/payment-operation';
import type { Payment } from '@db/schema';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

export const load: PageServerLoad = async ({ cookies }) => {
	// Read payment data from cookie
	const paymentDataJson = cookies.get('ipay88_payment_data');

	if (!paymentDataJson) {
		// No payment data, redirect to packages
		throw redirect(302, '/packages');
	}

	try {
		const paymentFields = JSON.parse(paymentDataJson);

		// Generate HTML form that auto-submits to iPay88
		const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Processing Payment...</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            background-color: #f5f5f5;
        }
        .container {
            text-align: center;
            background: white;
            padding: 2rem;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .spinner {
            border: 3px solid #f3f3f3;
            border-top: 3px solid #3498db;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 1rem;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        h1 {
            color: #333;
            margin-bottom: 0.5rem;
        }
        p {
            color: #666;
            margin: 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="spinner"></div>
        <h1>Processing Payment...</h1>
        <p>Please wait while we redirect you to the payment gateway.</p>
    </div>
    
    <form id="ipay88Form" method="POST" action="https://payment.ipay88.com.my/epayment/entry.asp">
        <input type="hidden" name="MerchantCode" value="${paymentFields.MerchantCode}" />
        <input type="hidden" name="PaymentId" value="${paymentFields.PaymentId}" />
        <input type="hidden" name="RefNo" value="${paymentFields.RefNo}" />
        <input type="hidden" name="Amount" value="${paymentFields.Amount}" />
        <input type="hidden" name="Currency" value="${paymentFields.Currency}" />
        <input type="hidden" name="ProdDesc" value="${paymentFields.ProdDesc}" />
        <input type="hidden" name="UserName" value="${paymentFields.UserName}" />
        <input type="hidden" name="UserEmail" value="${paymentFields.UserEmail}" />
        <input type="hidden" name="UserContact" value="${paymentFields.UserContact}" />
        <input type="hidden" name="Remark" value="${paymentFields.Remark}" />
        <input type="hidden" name="Lang" value="${paymentFields.Lang}" />
        <input type="hidden" name="Signature" value="${paymentFields.Signature}" />
        <input type="hidden" name="SignatureType" value="${paymentFields.SignatureType}" />
        <input type="hidden" name="Xfield1" value="${paymentFields.Xfield1}" />
        <input type="hidden" name="ResponseURL" value="${paymentFields.ResponseURL}" />
        <input type="hidden" name="BackendURL" value="${paymentFields.BackendURL}" />
    </form>
    
    <script>
        // Auto-submit the form when page loads
        document.getElementById('ipay88Form').submit();
    </script>
</body>
</html>`;

		// Delete the cookie after reading (one-time use)
		cookies.delete('ipay88_payment_data', { path: '/' });

		return {
			paymentHtml: html
		};
	} catch (error) {
		console.error('Error parsing payment data:', error);
		// Delete invalid cookie
		cookies.delete('ipay88_payment_data', { path: '/' });
		throw redirect(302, '/packages');
	}
};

export const actions: Actions = {
	default: async ({ request, locals, cookies }) => {
		try {
			const formData = await request.formData();

			// Extract form data
			const paymentMethod = formData.get('paymentMethod') as string;
			const name = formData.get('name') as string;
			const email = formData.get('email') as string;
			const phoneNumber = formData.get('phoneNumber') as string;
			const packageId = formData.get('packageId') as string;

			// Validate required fields
			if (!paymentMethod || !name || !email || !phoneNumber || !packageId) {
				return fail(400, {
					error: 'Missing required fields'
				});
			}

			// Get client information from user session
			const userId = locals.user?.id;
			if (!userId) {
				return fail(401, {
					error: 'User not authenticated'
				});
			}

			const client = await getClientByUserId(userId);
			if (!client) {
				return fail(404, {
					error: 'Client not found'
				});
			}

		const packageData = await getPackagesById(packageId);
		if (!packageData) {
			return fail(404, {
				error: 'Package not found'
			});
		}

		const packagePrice = Number(packageData.price ?? 0);

		// Create unique RefNo (max 20 chars): TXN + last 8 digits of timestamp + last 3 chars of client name
		// Format: TXN{timestampSuffix}{nameSuffix} (e.g., TXN12345678ABC)
		const timestamp = Date.now().toString();
		const timestampSuffix = timestamp.slice(-8); // Last 8 digits
		const clientName = client.name || 'USER';
		const nameSuffix = clientName.slice(-3).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'USR'; // Last 3 chars, uppercase, alphanumeric only
		const refNo = `TXN${timestampSuffix}${nameSuffix}`.substring(0, 20); // Ensure max 20 chars

		// Xfield1 contains packageId and clientId combined with comma separator
		const xfield1 = `${packageId},${client.id}`;

		// Format amount to 2 decimal places using canonical price
		const formattedAmount = packagePrice.toFixed(2);

		// Create payment record with pending status
		const paymentId = crypto.randomUUID();
		const payment: Payment = {
			id: paymentId,
			clientId: client.id,
			packageId: packageId,
			amount: formattedAmount,
			paymentMethod: paymentMethod,
			status: 'pending',
			invoiceUrl: null,
			bukkuInvoiceId: null,
			ipay88Key: refNo, // Store RefNo temporarily, will be updated to RefNo:TransId in callback
			createdAt: new Date()
		};

		try {
			await addPayment(payment);
			console.log('Payment record created with pending status:', {
				paymentId: payment.id,
				refNo: refNo,
				amount: formattedAmount
			});
		} catch (error) {
			console.error('Error creating payment record:', error);
			return fail(500, {
				error: 'Failed to create payment record'
			});
		}

			// Generate signature (Xfield1 is passed to include in signature calculation)
			const signature = generateRequestSignature(refNo, formattedAmount, 'MYR', xfield1);

			// Build iPay88 request fields
			const paymentFields = {
				MerchantCode: process.env.IPAY88_MERCHANT_CODE || '',
				PaymentId: paymentMethod,
				RefNo: refNo,
				Amount: formattedAmount,
				Currency: 'MYR',
				ProdDesc: 'Package Purchase',
				UserName: name,
				UserEmail: email,
				UserContact: phoneNumber,
				Remark: 'Package purchase',
				Lang: 'UTF-8',
				Signature: signature,
				SignatureType: 'HMACSHA512',
				Xfield1: xfield1,
				ResponseURL: `${process.env.PUBLIC_BASE_URL}/api/v1/payment/callback`,
				BackendURL: `${process.env.PUBLIC_BASE_URL}/api/v1/payment/callback`
			};

			// Store payment fields in cookie as JSON (expires in 5 minutes)
			const paymentDataJson = JSON.stringify(paymentFields);
			cookies.set('ipay88_payment_data', paymentDataJson, {
				path: '/',
				httpOnly: true,
				secure: process.env.ENVIRONMENT === 'production',
				sameSite: 'lax',
				maxAge: 300 // 5 minutes
			});
			
		} catch (error) {
			console.error('Payment processing error:', error);
			return fail(500, {
				error: 'Payment processing failed'
			});
		}
        // Redirect to GET /pay which will render the HTML
		return redirect(303, '/pay');
	}
};
