using BuildLah.Jwt.Models;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Services
{
    public class EncryptionService : IEncryptionService
    {
        private readonly ILogger<EncryptionService> _logger;

        public EncryptionService(
            ILogger<EncryptionService> logger
            )
        {
            _logger = logger;
        }

        #region AesAnyway
        /// <summary>
        /// AesAnyway is to integration encrypt cross platform use case
        /// Both platform share the same key
        /// </summary>
        /// <param name="plainText"></param>
        /// <param name="key"></param>
        /// <returns></returns>
        public string AesAnywayEncryption(string plainText, string key)
        {
            try
            {
                AesAnywhere aesAnywhere = new AesAnywhere();
                var encryptedText = aesAnywhere.Encrypt(plainText, key);
                return encryptedText;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "AesAnywayEncryption Error");
            }
            return null;
        }

        /// <summary>
        /// AesAnyway is to integration decrypt cross platform use case
        /// Both platform share the same key
        /// </summary>
        /// <param name="encryptedText"></param>
        /// <param name="key"></param>
        /// <returns></returns>
        public string AesAnywayDecryption(string encryptedText, string key)
        {
            try
            {
                AesAnywhere aesAnywhere = new AesAnywhere();
                var plainText = aesAnywhere.Decrypt(encryptedText, key);
                return plainText;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "AesAnywayDecryption Error");
            }
            return null;
        }
        #endregion

        #region AES CBC Pkcs#7
        /// <summary>
        /// Generate key and salt for the first time
        /// Store the key and salt to be use in encrypt and decryption
        /// </summary>
        /// <returns></returns>
        public (string Key, string IVBase64) AesInitialiseKeyIV()
        {
            AesModel aes = new AesModel();
            return aes.InitAesEncryptionKeyIV();

        }
        public string AesEncryption(string plainText, string key, string iv)
        {
            try
            {
                AesModel aes = new AesModel();
                return aes.AesEncrypt(plainText, key, iv);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "AesEncryption Error");
            }
            return null;
        }

        public string AesDecryption(string encryptedText, string key, string iv)
        {
            try
            {
                AesModel aes = new AesModel();
                return aes.AesDecrypt(encryptedText, key, iv);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "AesDecryption Error");
            }
            return null;
        }
        #endregion

        #region Rsa
        /// <summary>
        /// Generate RSA key pair pem file at Certificates folder
        /// </summary>
        /// <param name="keySize"></param>
        public async Task RsaGenerateKeyPair(int keySize)
        {
            try
            {
                RsaModel rsa = new RsaModel();
                await rsa.GenerateRsaKeyPairPemFile(keySize);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "RsaGenerateKeyPair Error");
            }
        }
        public string RsaEncryption(string plainText, string publicKey)
        {
            try
            {
                RsaModel rsa = new RsaModel();
                return rsa.Encrypt(publicKey, plainText);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "RsaEncryption Error");
            }
            return null;
        }

        public string RsaDecryption(string encryptedText, string privateKey)
        {
            try
            {
                RsaModel rsa = new RsaModel();
                return rsa.Decrypt(privateKey, encryptedText);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "RsaDecryption Error");
            }
            return null;
        }
        #endregion

        public string GenerateSecureToken(int length = 32)
        {
            try
            {
                var randomNumber = new byte[length];
                using (var rng = System.Security.Cryptography.RandomNumberGenerator.Create())
                {
                    rng.GetBytes(randomNumber);
                    return Convert.ToBase64String(randomNumber);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "GenerateSecureToken Error");
            }
            return null;
        }
    }
}
