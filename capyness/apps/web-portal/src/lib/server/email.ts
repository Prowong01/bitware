import type { MailDataRequired } from '@sendgrid/mail';
import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';
import { generateIcsFile } from './utils/calendar.js';
import { formatMalaysia } from '@db/utils/date.js';

dotenv.config();

/**
 * Send verification email with 6-digit code
 */
export async function sendVerificationEmail(
    email: string,
    code: string,
    fullName: string,
    userId: string
): Promise<void> {
    if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
        throw new Error('SendGrid API key or from email not configured');
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    const baseUrl = process.env.PUBLIC_BASE_URL ?? '';
    const verifyUrl = `${baseUrl}/verify-email?userId=${encodeURIComponent(userId)}`;

    const msg: MailDataRequired = {
        to: email,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: 'Verify your Capyness account',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Verify your Capyness account</title>
            </head>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background-color: #f8f9fa; padding: 30px; border-radius: 10px; text-align: center;">
                    <h1 style="color: #2c3e50; margin-bottom: 20px;">Welcome to Capyness, ${fullName}!</h1>
                    <p style="font-size: 16px; margin-bottom: 30px;">Thank you for registering. Please verify your email address by entering the code below or clicking the button:</p>
                    
                    <div style="background-color: #ffffff; border: 2px solid #3498db; border-radius: 8px; padding: 20px; margin: 30px 0; display: inline-block;">
                        <div style="font-size: 32px; font-weight: bold; color: #3498db; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                            ${code}
                        </div>
                    </div>
                    
                    <div style="margin: 20px 0;">
                        <a href="${verifyUrl}" style="display: inline-block; background-color: #3498db; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold;">
                            Verify Email
                        </a>
                    </div>
                    
                    <p style="font-size: 14px; color: #666; margin-top: 20px;">
                        This code will expire in 1 hour.
                    </p>
                    
                    <p style="font-size: 14px; color: #666; margin-top: 20px;">
                        If you didn't create an account with Capyness, please ignore this email.
                    </p>
                </div>
                <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
                    <p>© ${new Date().getFullYear()} Capyness. All rights reserved.</p>
                </div>
            </body>
            </html>
        `,
        text: `
Welcome to Capyness, ${fullName}!

Thank you for registering. Please verify your email address by entering the code below or visiting the link:

Verification Code: ${code}

Verify Link: ${verifyUrl}

This code will expire in 1 hour.

If you didn't create an account with Capyness, please ignore this email.

© ${new Date().getFullYear()} Capyness. All rights reserved.
        `.trim()
    };

    try {
        await sgMail.send(msg);
    } catch (error) {
        console.error('Error sending verification email:', error);
        throw error;
    }
}

/**
 * Send password reset email with 6-digit code
 */
export async function sendPasswordResetEmail(
    email: string,
    code: string,
    fullName: string
): Promise<void> {
    if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
        throw new Error('SendGrid API key or from email not configured');
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    const msg: MailDataRequired = {
        to: email,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: 'Reset your Capyness account password',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Reset your Capyness account password</title>
            </head>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background-color: #f8f9fa; padding: 30px; border-radius: 10px; text-align: center;">
                    <h1 style="color: #2c3e50; margin-bottom: 20px;">Hi ${fullName || 'there'},</h1>
                    <p style="font-size: 16px; margin-bottom: 30px;">We received a request to reset your Capyness password. Enter the code below to continue:</p>

                    <div style="background-color: #ffffff; border: 2px solid #d77e56; border-radius: 8px; padding: 20px; margin: 30px 0; display: inline-block;">
                        <div style="font-size: 32px; font-weight: bold; color: #d77e56; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                            ${code}
                        </div>
                    </div>

                    <p style="font-size: 14px; color: #666; margin-top: 20px;">
                        This code will expire in 1 hour. If you didn’t request this, you can safely ignore this email.
                    </p>
                </div>
                <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
                    <p>© ${new Date().getFullYear()} Capyness. All rights reserved.</p>
                </div>
            </body>
            </html>
        `,
        text: `
Hello ${fullName || 'there'},

We received a request to reset your Capyness password. Enter the code below to continue:

Password Reset Code: ${code}

This code will expire in 1 hour. If you didn’t request this reset, you can safely ignore this email.

© ${new Date().getFullYear()} Capyness. All rights reserved.
        `.trim()
    };

    try {
        await sgMail.send(msg);
    } catch (error) {
        console.error('Error sending password reset email:', error);
        throw error;
    }
}

/**
 * Send booking notification email with .ics calendar attachment
 */
export async function sendBookingNotificationEmail(
    clientName: string,
    therapistName: string | null,
    sessionTypeName: string,
    startTime: Date, // UTC date from database
    endTime: Date, // UTC date from database
    mode: string,
    remarks: string | null,
    isRescheduled: boolean = false,
    oldStartTime: Date | null = null, // UTC date from database
    oldEndTime: Date | null = null // UTC date from database
): Promise<void> {
    if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
        throw new Error('SendGrid API key or from email not configured');
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    // Format dates for display
    const formattedDate = formatMalaysia(startTime, 'EEEE, MMMM d, yyyy');
    const formattedStartTime = formatMalaysia(startTime, 'h:mm a');
    const formattedEndTime = formatMalaysia(endTime, 'h:mm a');
    
    // Format old dates if rescheduled
    let oldFormattedDate = '';
    let oldFormattedStartTime = '';
    let oldFormattedEndTime = '';
    if (isRescheduled && oldStartTime && oldEndTime) {
        oldFormattedDate = formatMalaysia(oldStartTime, 'EEEE, MMMM d, yyyy');
        oldFormattedStartTime = formatMalaysia(oldStartTime, 'h:mm a');
        oldFormattedEndTime = formatMalaysia(oldEndTime, 'h:mm a');
    }
    
    // Prepare location based on mode
    const location = mode === 'In Person' 
        ? 'Capyness Psychology (In-Person Session)' 
        : 'Online Session (Virtual)';

    // Generate .ics file content
    const title = isRescheduled ? `Rescheduled booking: ${sessionTypeName}` : `New booking: ${sessionTypeName}`;
    const description = `Client: ${clientName}\n${therapistName ? `Therapist: ${therapistName}\n` : ''}Session Type: ${sessionTypeName}\nMode: ${mode}${remarks ? `\nRemarks: ${remarks}` : ''}`;
    
    const icsContent = generateIcsFile(
        title,
        description,
        startTime, // Use UTC dates for .ics file
        endTime,
        location
    );

    // Convert .ics content to base64 for attachment
    const icsBuffer = Buffer.from(icsContent, 'utf-8');
    const icsBase64 = icsBuffer.toString('base64');

    const emailSubject = isRescheduled 
        ? `Rescheduled Booking: ${sessionTypeName} - ${clientName}`
        : `New Booking: ${sessionTypeName} - ${clientName}`;
    
    const emailTitle = isRescheduled 
        ? 'Booking Rescheduled Notification'
        : 'New Booking Notification';

    const msg: MailDataRequired = {
        to: 'hello@capynesspsychology.com',
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: emailSubject,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${emailTitle}</title>
            </head>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background-color: #f8f9fa; padding: 30px; border-radius: 10px;">
                    <h1 style="color: #2c3e50; margin-bottom: 20px;">${emailTitle}</h1>
                    
                    ${isRescheduled && oldStartTime && oldEndTime ? `
                    <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #ffc107;">
                        <h3 style="color: #856404; margin-top: 0;">Previous Booking Time</h3>
                        <p style="margin: 5px 0; color: #856404;">
                            <strong>Date:</strong> ${oldFormattedDate}<br>
                            <strong>Time:</strong> ${oldFormattedStartTime} - ${oldFormattedEndTime}
                        </p>
                    </div>
                    ` : ''}
                    
                    <div style="background-color: #ffffff; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        <h2 style="color: #3498db; margin-top: 0;">${isRescheduled ? 'New' : 'Booking'} Details</h2>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold; width: 150px;">Client:</td>
                                <td style="padding: 8px 0;">${clientName}</td>
                            </tr>
                            ${therapistName ? `
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Therapist:</td>
                                <td style="padding: 8px 0;">${therapistName}</td>
                            </tr>
                            ` : ''}
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Session Type:</td>
                                <td style="padding: 8px 0;">${sessionTypeName}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Date:</td>
                                <td style="padding: 8px 0;">${formattedDate}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Time:</td>
                                <td style="padding: 8px 0;">${formattedStartTime} - ${formattedEndTime}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Mode:</td>
                                <td style="padding: 8px 0;">${mode}</td>
                            </tr>
                            ${remarks ? `
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Remarks:</td>
                                <td style="padding: 8px 0;">${remarks}</td>
                            </tr>
                            ` : ''}
                        </table>
                    </div>
                    
                    <p style="font-size: 14px; color: #666; margin-top: 20px;">
                        A calendar invitation (.ics file) is attached to this email. You can import it into your calendar application.
                    </p>
                </div>
                <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
                    <p>© ${new Date().getFullYear()} Capyness. All rights reserved.</p>
                </div>
            </body>
            </html>
        `,
        text: `
${emailTitle}

${isRescheduled && oldStartTime && oldEndTime ? `
Previous Booking Time:
Date: ${oldFormattedDate}
Time: ${oldFormattedStartTime} - ${oldFormattedEndTime}

` : ''}${isRescheduled ? 'New ' : ''}Booking Details:
Client: ${clientName}
${therapistName ? `Therapist: ${therapistName}\n` : ''}Session Type: ${sessionTypeName}
Date: ${formattedDate}
Time: ${formattedStartTime} - ${formattedEndTime}
Mode: ${mode}
${remarks ? `Remarks: ${remarks}\n` : ''}
A calendar invitation (.ics file) is attached to this email. You can import it into your calendar application.

© ${new Date().getFullYear()} Capyness. All rights reserved.
        `.trim(),
        attachments: [
            {
                content: icsBase64,
                filename: `${isRescheduled ? 'rescheduled-' : ''}booking-${formatMalaysia(startTime, 'yyyy-MM-dd')}.ics`,
                type: 'text/calendar',
                disposition: 'attachment'
            }
        ]
    };

    try {
        await sgMail.send(msg);
    } catch (error) {
        console.error('Error sending booking notification email:', error);
        // Don't throw error - booking is already created, email failure shouldn't break the flow
    }
}

