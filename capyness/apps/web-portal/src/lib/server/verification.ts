import { db } from '@db';
import { users } from '@db/schema';
import { and, eq, gt } from 'drizzle-orm';

/**
 * Generate a random 6-digit verification code
 */
export function generateVerificationCode(): string {
    // Generate random number between 100000 and 999999
    const code = Math.floor(Math.random() * 900000) + 100000;
    return code.toString().padStart(6, '0');
}

/**
 * Generate expiration timestamp (1 hour from now)
 */
export function generateCodeExpiration(): Date {
    const expiration = new Date();
    expiration.setHours(expiration.getHours() + 1);
    return expiration;
}

/**
 * Check if a verification code has expired
 */
export function isCodeExpired(expiresAt: Date | null): boolean {
    if (!expiresAt) {
        return true;
    }
    return new Date() > expiresAt;
}

/**
 * Check if a verification code already exists for any unexpired verification
 * This function is imported from user-operation to avoid circular dependencies
 * Use the one from user-operation instead
 */
export async function checkCodeExists(code: string): Promise<boolean> {
    const now = new Date();
    
    const result = await db
        .select()
        .from(users)
        .where(
            and(
                eq(users.emailVerificationCode, code),
                gt(users.emailVerificationCodeExpiresAt, now),
                eq(users.isEmailVerified, false)
            )
        )
        .limit(1)
        .execute();

    return result.length > 0;
}

/**
 * Generate a unique verification code that doesn't collide with existing codes
 * Retries up to 10 times if collision is detected
 */
export async function generateUniqueVerificationCode(): Promise<string> {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
        const code = generateVerificationCode();
        const exists = await checkCodeExists(code);

        if (!exists) {
            return code;
        }

        attempts++;
    }

    // If we've exhausted all attempts, throw an error
    // This is extremely unlikely with 6-digit codes
    throw new Error('Failed to generate unique verification code after multiple attempts');
}

/**
 * Check if a password reset code already exists for any unexpired reset request
 */
export async function checkPasswordResetCodeExists(code: string): Promise<boolean> {
    const now = new Date();

    const result = await db
        .select()
        .from(users)
        .where(
            and(
                eq(users.passwordResetCode, code),
                gt(users.passwordResetCodeExpiresAt, now)
            )
        )
        .limit(1)
        .execute();

    return result.length > 0;
}

/**
 * Generate a unique password reset code
 */
export async function generateUniquePasswordResetCode(): Promise<string> {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
        const code = generateVerificationCode();
        const exists = await checkPasswordResetCodeExists(code);

        if (!exists) {
            return code;
        }

        attempts++;
    }

    throw new Error('Failed to generate unique password reset code after multiple attempts');
}

