import { PreSubscriptionStatus } from '../subscription/enum';
import { DeviceType, PoolCategory } from './enum';

// request models
export interface PreRegisterRequestModel {
	tenantId: string;
	companyName: string;
	adminName: string;
	email: string;
	identityNo: string;
	phoneNumber: string;
	password: string;
	productCurrencyId: string;
}

export interface LoginModel {
	email: string;
	password: string;
	device: RegisterDeviceModel;
}

// response models
export interface LoginResponseModel {
	id: string;
	email: string;
	roles: string[];
	accessToken: string;
	refreshToken: string;
	errorCode: string;
	errorMessage: string;
}

export interface TenantRegisterResponseModel {
	tenantId: string;
	verificationToken: string;
}

export interface CheckRegisterStatusResponseModel {
	status: PreSubscriptionStatus;
	tenantLoginResponse: LoginResponseModel;
}

// sub models
export interface RegisterDeviceModel {
	deviceNo: string;
	deviceType: DeviceType;
	registrationId: string;
	guiVersion: string;
}

export interface SignUpStepOneModel {
	tenantId: string;
	email: string;
	password: string;
}

export interface SignUpStepThreeModel {
	companyName: string;
	fullName: string;
	identityNo: string;
	contactNumber: string;
	otpCode: string;
}

export interface SignUpStepFiveModel {
	address: string;
	country: string;
	postcode: string;
	city: string;
	state: string;
}
