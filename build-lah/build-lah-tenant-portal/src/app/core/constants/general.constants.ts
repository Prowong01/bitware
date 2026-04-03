import { startOfYear, subYears, addYears, getYear } from 'date-fns';

export const BlankSpacePattern = /^\s+.*/;
export const DefaultPasswordPattern =
	/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])(?=.*[a-zA-Z]).{8,}$/;
export const EmailPattern =
	/^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
export const EmailPattern_RFC2822 =
	/[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/;
export const DefaultURLPattern =
	/^(http[s]?:\/\/){0,1}(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&\/\/=]*)$/;
export const ICPattern =
	/(([[0-9]{2})(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01]))-([0-9]{2})-([0-9]{4})/;
export const PhonePattern = /^(\d{3})-? ?(\d{3,4}) ?(\d{4})$/;
export const TwoDecimalPercentagePattern = /^([0-9]+(\.[0-9]{0,2})?|100(\.0[0]?)?)$/;
export const FinanceDataAmountPattern = /^(?:\d|\+|\-|\/|\*|\(|\)|\.|\,|)*$/g;
export const ErrorCodeTokenExpired = 'TOKEN_EXPIRED_ERROR';
export const ErrorCodeAccountNotVerified = 'ERR_ACCOUNT_NOT_VERIFIED';
export const ErrorUserProfileNotComplete = 'ERR_USER_PROFILE_NOT_COMPLETE';
export const ErrorVerifyEmailTokenExpired = 'ERR_VERIFY_EMAIL_TOKEN_EXPIRED';
export const ErrorUserCompletedVerification = 'ERR_USER_ALREADY_COMPLETE_EMAIL_VERIFY';
export const ErrorResetPasswordTokenExpired = 'ERR_RESET_PASSWORD_TOKEN_EXPIRED';

export const DATE_FORMATS = {
	parse: {
		dateInput: 'DD/MM/YYYY',
	},
	display: {
		default: 'd MMM y',
		dateInput: 'DD/MM/YYYY',
		monthYearLabel: 'MMM YYYY',
		dateA11yLabel: 'LL',
		monthYearA11yLabel: 'MMMM YYYY',
		dateYearLabel: 'MMM DD, YYYY',
		dateTimeLabel: 'MMM DD, YYYY HH:mm',
	},
};

export const YEAR_FORMATS = {
	parse: {
		dateInput: 'YYYY',
	},
	display: {
		dateInput: 'YYYY',
		monthYearLabel: 'MMM YYYY',
		dateA11yLabel: 'LL',
		monthYearA11yLabel: 'MMMM YYYY',
	},
};

export const MONTH_YEAR_FORMATS = {
	parse: {
		dateInput: 'MM/YYYY',
	},
	display: {
		dateInput: 'MM/YYYY',
		monthYearLabel: 'MMM YYYY',
		dateA11yLabel: 'LL',
		monthYearA11yLabel: 'MMMM YYYY',
	},
};

export const DefaultCountryCode: string = '+60';

export const DefaultCountry: string = 'MY';

export const DefaultCountryId: number = 127;

export const FileSizeLimit: number = 104857600;

export const FileNameLimit: number = 100;

export const MaxRepresentative: number = 4;

export const ImageFileFormat: string[] = ['image/png', 'image/jpeg', 'image/gif'];

export const DocumentFormat: string[] = [
	'.docx',
	'.csv',
	'application/pdf',
	'application/msword',
	'application/vnd.ms-powerpoint',
	'application/vnd.vnd.ms-excel',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'application/vnd.openxmlformats-officedocument.presentationml.presentation',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export const AllFileFormat: string[] = [
	'image/png',
	'image/jpeg',
	'image/gif',
	'.docx',
	'.csv',
	'application/pdf',
	'application/msword',
	'application/vnd.ms-powerpoint',
	'application/vnd.vnd.ms-excel',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'application/vnd.openxmlformats-officedocument.presentationml.presentation',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export const VideoFileFormat: string[] = ['video/mp4'];

export const MaxBulkUploadFiles: number = 10;

export const MaxBulkUploadFileSize: number = 1073741824; // 1GB

export const MaxUploadFileSize: number = 104857600; // 100 MB

export const MalaysiaCode: string = 'MY';

export const ICMaskFormat = '999999-99-9999';

export const PassportFormat = /^[a-zA-Z0-9]{8,9}$/;

export const MinDate = '01/01/2020';

export const CURRENT_YEAR = getYear(startOfYear(new Date()));

export const APP_VERSION = '1.0.0';
