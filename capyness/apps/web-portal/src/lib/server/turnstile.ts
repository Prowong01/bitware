export interface TurnstileValidationResult {
    success: boolean;
    errorCodes?: string[];
}

export async function validateTurnstileToken(token: string): Promise<TurnstileValidationResult> {
    const secretKey = process.env.TURNSTILE_SECRET_KEY;

    if (!secretKey) {
        throw new Error('TURNSTILE_SECRET_KEY environment variable is required');
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            secret: secretKey,
            response: token,
        }),
    });

    const result = await response.json();

    return {
        success: result.success,
        errorCodes: result['error-codes'],
    };
}
