using System.ComponentModel.DataAnnotations;

namespace BuildLah.BaseUser.Models
{
    public enum OAuthType
    {
        Facebook = 1,
        Twitter = 2,
        Google = 3,
        Apple = 4,
        AzureAd = 5
    }
    public enum ChangePasswordResult
    {
        Successful = 0,
        UserNotExist = 1,
        PasswordNotMatch = 2,
        PasswordLowStrength = 3
    }
    public enum ResetPasswordResult
    {
        Successful = 0,
        UserNotExist = 1,
        ResetFailed = 2,
        PasswordLowStrength = 3
    }
    /// <summary>
    /// Represents the customer login result enumeration
    /// </summary>
    public enum UserLoginResults
    {
        /// <summary>
        /// Login successful
        /// </summary>
        Successful = 1,
        /// <summary>
        /// Customer not exist (email or username)
        /// </summary>
        UserNotExist = 2,
        /// <summary>
        /// Wrong password
        /// </summary>
        WrongPassword = 3,
        /// <summary>
        /// Account have not been activated
        /// </summary>
        NotActive = 4,
        /// <summary>
        /// Customer has been deleted 
        /// </summary>
        Deleted = 5,
        /// <summary>
        /// Customer not registered 
        /// </summary>
        NotRegistered = 6,
        /// <summary>
        /// Account not confirmed email or phone number
        /// </summary>
        NotAllowed = 7,
        /// <summary>
        /// Account has been locked that exceeded access failed count
        /// </summary>
        Locked = 8
    }

    public enum DeleteUserResult
    {
        Successful = 0,
        Failed = 1,
    }

    internal enum ErrorCode
    {
        ERR_ADD_ROLE_FAILED,
        ERR_CREATE_ROLE_FAILED,
        ERR_EMAIL_REQ,
        ERR_EMAIL_EMPTY,
        ERR_INVALID_ROLE,
        ERR_PASSWORD_LOW_STRENGTH,
        ERR_PASSWORD_REQ,
        ERR_REGISTRATION_FAILED,
        ERR_SYSTEM,
        ERR_USER_ALREADY_REGISTERED,
        ERR_USERNAME_INVALID_FORMAT,
        ERR_USERNAME_REQ,
    }
}
