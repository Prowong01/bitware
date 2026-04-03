import { Role } from "./enum";

export interface NewUserModel {
    fullName: string;
    email: string;
    phoneNumber?: string | null;
    password: string;
    role: Role;
    code?: string;
    isSubUser: boolean;
    parentUserId?: string;
    isEmailVerified: boolean;
    emailVerificationCode?: string | null;
    emailVerificationCodeExpiresAt?: Date | null;
    passwordResetCode?: string | null;
    passwordResetCodeExpiresAt?: Date | null;
}