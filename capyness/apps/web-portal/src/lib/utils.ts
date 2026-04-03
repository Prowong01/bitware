/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Action } from 'svelte/action';
import pkg from 'google-libphonenumber';
import { alertMessage } from './store';
const {PhoneNumberFormat, PhoneNumberUtil} = pkg;

export const fadeInOnView: Action<HTMLElement> = (node) => {
    let hasIntersected = false;

    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting && !hasIntersected) {
                hasIntersected = true;
                node.dispatchEvent(new CustomEvent('enterview'));
                observer.unobserve(node);
            }
        },
        { threshold: 0.1 }
    );

    observer.observe(node);

    return {
        destroy() {
            observer.unobserve(node);
        },
    };
}

export const formatPhoneNumber = (value: string): string | null => {
    const phoneUtil = PhoneNumberUtil.getInstance();

    const number = phoneUtil.parse(value, 'MY'); // Assuming 'MY' is the default region code

    if (!phoneUtil.isValidNumber(number)) {
        return null;
    }

    return phoneUtil.format(number, PhoneNumberFormat.E164);
}

export const formatPhoneNumberWithoutPlus = (value: string): string | null => {
    const phoneUtil = PhoneNumberUtil.getInstance();

    const number = phoneUtil.parse(value, 'MY'); // Assuming 'MY' is the default region code

    if (!phoneUtil.isValidNumber(number)) {
        return null;
    }

    const e164Formatted = phoneUtil.format(number, PhoneNumberFormat.E164);
    // Remove the '+' prefix
    return e164Formatted.startsWith('+') ? e164Formatted.substring(1) : e164Formatted;
}

export const isIcValid = (value: string): boolean => {
    const icRegex = /^\d{6}-\d{2}-\d{4}$/
    return icRegex.test(value);
}

export const dataUrlToBlob = (dataUrl: string): Blob => {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], {type:mime});
}

export const onEnhance = () => {
	return async (event: any) => {
        if (event?.result?.data?.error) {
            alertMessage.set(event?.result?.data?.error);
            return;
        }

        window.location.reload();
    }
}

// Form validation utilities
export const validateName = (name: string): string | null => {
	if (!name.trim()) {
		return 'Name is required';
	}
	return null;
}

export const validateEmail = (email: string): string | null => {
	if (!email.trim()) {
		return 'Email is required';
	}
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(email.trim())) {
		return 'Please enter a valid email address';
	}
	return null;
}

export const validateGender = (gender: string): string | null => {
	if (!gender) {
		return 'Gender is required';
	}
	return null;
}

export const validateNationality = (nationality: string): string | null => {
	if (!nationality.trim()) {
		return 'Nationality is required';
	}
	return null;
}

export const validateIC = (ic: string, nationality: string): string | null => {
	if (!ic.trim()) {
		return 'IC/Passport Number is required';
	}
	// Validate Malaysian IC format (12 digits)
	const isMalaysian = nationality.toLowerCase().includes('malaysian');
	const cleanIc = ic.replace(/-/g, '');
	if (isMalaysian && !/^\d{12}$/.test(cleanIc)) {
		return 'Malaysian IC must be exactly 12 digits (e.g., 901231125678)';
	}
	return null;
}

export const validatePhoneNumber = (phone: string): string | null => {
	if (!phone.trim()) {
		return 'Phone number is required';
	}
	if (!formatPhoneNumber(phone)) {
		return 'Invalid phone number format';
	}
	return null;
}

export const validateLocation = (location: string): string | null => {
	if (!location.trim()) {
		return 'Location is required';
	}
	return null;
}

export const validateOccupation = (occupation: string): string | null => {
	if (!occupation.trim()) {
		return 'Occupation is required';
	}
	return null;
}

export const validateReason = (reason: string): string | null => {
	if (!reason.trim()) {
		return 'Reason for service is required';
	}
	return null;
}

export const validateLanguages = (isEnglish: boolean, isChinese: boolean, isMalay: boolean): string | null => {
	if (!isEnglish && !isChinese && !isMalay) {
		return 'Please select at least one preferred language';
	}
	return null;
}

export const validateEmergencyContactName = (name: string): string | null => {
	if (!name.trim()) {
		return 'Emergency contact name is required';
	}
	return null;
}

export const validateEmergencyContactNumber = (phone: string): string | null => {
	if (!phone.trim()) {
		return 'Emergency contact number is required';
	}
	if (!formatPhoneNumber(phone)) {
		return 'Invalid phone number format';
	}
	return null;
}

export const validateEmergencyContactRelationship = (relationship: string): string | null => {
	if (!relationship.trim()) {
		return 'Emergency contact relationship is required';
	}
	return null;
}