import bcrypt from 'bcrypt';
import { users, type User } from '../schema';
import { db } from '..';
import { eq, and, sql, gt } from 'drizzle-orm';
import type { NewUserModel } from '../models/user-model';
import { nowUtc } from '../utils/date';

export const insertUser = async (newUser: NewUserModel, tx: any = null) => {
    const user: User = {
        id: crypto.randomUUID().toString(),
        fullName: newUser.fullName,
        email: newUser.email.toLowerCase(),
        phoneNumber: newUser.phoneNumber ? newUser.phoneNumber.trim() : null,
        role: newUser.role,
        isSubUser: newUser.isSubUser,
        parentUserId: newUser.parentUserId ?? null,
        isEmailVerified: newUser.isEmailVerified,
        emailVerificationCode: newUser.emailVerificationCode ?? null,
        emailVerificationCodeExpiresAt: newUser.emailVerificationCodeExpiresAt ?? null,
        passwordResetCode: newUser.passwordResetCode ?? null,
        passwordResetCodeExpiresAt: newUser.passwordResetCodeExpiresAt ?? null,
        password: '', // Placeholder, will be set after hashing
        code: newUser.code || '',
        createdAt: nowUtc(),
        modifiedAt: nowUtc(),
        isDeleted: false,
        deletedAt: null,
        bukkuContactId: null,
    }
    user.password = await bcrypt.hash(newUser.password, 10);

    if (tx) {
        // If a transaction is provided, use it to insert the new user
        await tx.insert(users).values(user).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(users).values(user).execute();
    }

    return user;
}

export const getUserById = async (id: string) => {
    var userResult: any = await db.select().from(users).where(eq(users.id, id)).execute();

    if (userResult.length === 0) {
        return null;
    }

    return userResult[0];
}

export const getUserByEmail = async (email: string) => {
    var userResult: any = await db.select().from(users).where(eq(users.email, email)).execute();

    if (userResult.length === 0) {
        return null;
    }

    return userResult[0];
}

export const getUserByFullName = async (fullName: string) => {
    const result: any = await db
        .select()
        .from(users)
        .where(and(eq(users.fullName, fullName), eq(users.isDeleted, false)))
        .limit(1)
        .execute();

    if (result.length === 0) {
        return null;
    }

    return result[0];
}

export const updateUser = async (user: User, tx: any = null) => {
    user.modifiedAt = nowUtc();

    if (tx) {
        // If a transaction is provided, use it to update the user
        await tx.update(users).set(user).where(eq(users.id, user.id)).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.update(users).set(user).where(eq(users.id, user.id)).execute();
    }

    return user;
}

export const deleteUser = async (id: string) => {
    const user = await getUserById(id);

    if (!user) {
        throw new Error('User not found');
    }

    user.email = '[deleted]' + user.email; // Mask email to prevent accidental use
    user.fullName = '[deleted]' + user.fullName; // Mask full name
    user.phoneNumber = null; // Clear phone number
    user.isDeleted = true;
    user.deletedAt = nowUtc();

    await updateUser(user);

    return true;
}

/**
 * Update email verification code for a user
 */
export const updateEmailVerificationCode = async (
    userId: string,
    code: string,
    expiresAt: Date,
    tx: any = null
) => {
    const updateData: Partial<User> = {
        emailVerificationCode: code,
        emailVerificationCodeExpiresAt: expiresAt,
        modifiedAt: nowUtc(),
    };

    if (tx) {
        await tx.update(users).set(updateData).where(eq(users.id, userId)).execute();
    } else {
        await db.update(users).set(updateData).where(eq(users.id, userId)).execute();
    }
}

/**
 * Verify user email - sets isEmailVerified to true and clears verification code
 */
export const verifyUserEmail = async (userId: string, tx: any = null) => {
    const updateData: Partial<User> = {
        isEmailVerified: true,
        emailVerificationCode: null,
        emailVerificationCodeExpiresAt: null,
        modifiedAt: nowUtc(),
    };

    if (tx) {
        await tx.update(users).set(updateData).where(eq(users.id, userId)).execute();
    } else {
        await db.update(users).set(updateData).where(eq(users.id, userId)).execute();
    }
}

/**
 * Find user by verification code (for collision checking)
 */
export const getUserByEmailVerificationCode = async (code: string) => {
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

    if (result.length === 0) {
        return null;
    }

    return result[0];
}

/**
 * Check if a verification code exists for any unexpired verification
 */
export const checkCodeExists = async (code: string): Promise<boolean> => {
    const user = await getUserByEmailVerificationCode(code);
    return user !== null;
}

/**
 * Set password reset code for a user
 */
export const setPasswordResetCode = async (
    userId: string,
    code: string,
    expiresAt: Date,
    tx: any = null
) => {
    const updateData: Partial<User> = {
        passwordResetCode: code,
        passwordResetCodeExpiresAt: expiresAt,
        modifiedAt: nowUtc(),
    };

    if (tx) {
        await tx.update(users).set(updateData).where(eq(users.id, userId)).execute();
    } else {
        await db.update(users).set(updateData).where(eq(users.id, userId)).execute();
    }
}

/**
 * Clear password reset code for a user
 */
export const clearPasswordResetCode = async (userId: string, tx: any = null) => {
    const updateData: Partial<User> = {
        passwordResetCode: null,
        passwordResetCodeExpiresAt: null,
        modifiedAt: nowUtc(),
    };

    if (tx) {
        await tx.update(users).set(updateData).where(eq(users.id, userId)).execute();
    } else {
        await db.update(users).set(updateData).where(eq(users.id, userId)).execute();
    }
}

/**
 * Fetch user by email and password reset code (ensuring active code)
 */
export const getUserByPasswordResetCode = async (email: string, code: string) => {
    const now = new Date();
    const result = await db
        .select()
        .from(users)
        .where(
            and(
                eq(users.email, email.toLowerCase()),
                eq(users.passwordResetCode, code),
                gt(users.passwordResetCodeExpiresAt, now)
            )
        )
        .limit(1)
        .execute();

    if (result.length === 0) {
        return null;
    }

    return result[0];
}

/**
 * Update user password and optionally clear reset code
 */
export const updateUserPassword = async (
    userId: string,
    password: string,
    options: { clearResetCode?: boolean } = {}
) => {
    const hashed = await bcrypt.hash(password, 10);

    const updateData: Partial<User> = {
        password: hashed,
        modifiedAt: nowUtc(),
    };

    if (options.clearResetCode) {
        updateData.passwordResetCode = null;
        updateData.passwordResetCodeExpiresAt = null;
    }

    await db.update(users).set(updateData).where(eq(users.id, userId)).execute();
}

/**
 * Update user's Bukku contact ID
 */
export const updateUserBukkuContactId = async (userId: string, bukkuContactId: string) => {
    const updateData: Partial<User> = {
        bukkuContactId,
        modifiedAt: nowUtc(),
    };

    await db.update(users).set(updateData).where(eq(users.id, userId)).execute();
}