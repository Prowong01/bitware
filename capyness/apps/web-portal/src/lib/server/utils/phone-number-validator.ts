export const validatePhoneNumber = (phoneNumber: string): boolean => {
    // Regular expression to validate phone numbers in the format +60XXXXXXXXXX
    // where X is a digit. The length can be between 10 to 15 digits.
    // Malaysia's phone numbers typically start with +60 followed by 9 to 14 digits.
    const phoneRegex = /^\+60\d{9,14}$/;
    return phoneRegex.test(phoneNumber);
}