using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Models
{
    /// <summary>
    /// Generate Key and Salt for the first time.
    /// Key and Iv to be store securely and use during encryption and decryption.
    /// </summary>
    internal class AesModel
    {
        public (string Key, string IVBase64) InitAesEncryptionKeyIV()
        {
            var key = GetEncodedRandomStringAsKey(32); // 256
            Aes cipher = CreateCBCPKCS7PaddingCipher(key);
            var IVBase64 = Convert.ToBase64String(cipher.IV);
            return (key, IVBase64);
        }

        internal string AesDecrypt(string encryptedText, string key, string iv)
        {
            if (string.IsNullOrEmpty(encryptedText) || string.IsNullOrEmpty(iv) || string.IsNullOrEmpty(key))
                return null;

            Aes cipher = CreateCBCPKCS7PaddingCipher(key);
            cipher.IV = Convert.FromBase64String(iv);

            ICryptoTransform cryptTransform = cipher.CreateDecryptor();
            byte[] encryptedBytes = Convert.FromBase64String(encryptedText);
            byte[] plainBytes = cryptTransform.TransformFinalBlock(encryptedBytes, 0, encryptedBytes.Length);

            return Encoding.UTF8.GetString(plainBytes);
        }

        internal string AesEncrypt(string text, string key, string iv)
        {
            if (string.IsNullOrEmpty(text) || string.IsNullOrEmpty(iv) || string.IsNullOrEmpty(key))
                return null;

            Aes cipher = CreateCBCPKCS7PaddingCipher(key);
            cipher.IV = Convert.FromBase64String(iv);

            ICryptoTransform cryptTransform = cipher.CreateEncryptor();
            byte[] plaintext = Encoding.UTF8.GetBytes(text);
            byte[] cipherText = cryptTransform.TransformFinalBlock(plaintext, 0, plaintext.Length);

            return Convert.ToBase64String(cipherText);
        }

        internal string GetEncodedRandomStringAsKey(int length)
        {
            var base64 = Convert.ToBase64String(GenerateRandomBytes(length));
            return base64;
        }

        internal Aes CreateCBCPKCS7PaddingCipher(string keyBase64)
        {
            // Default values: Keysize 256, Padding PKC27
            Aes cipher = Aes.Create();
            cipher.Mode = CipherMode.CBC;  // Ensure the integrity of the ciphertext if using CBC

            cipher.Padding = PaddingMode.PKCS7;
            cipher.Key = Convert.FromBase64String(keyBase64);

            return cipher;
        }

        private byte[] GenerateRandomBytes(int length)
        {
            var byteArray = new byte[length];
            RandomNumberGenerator.Fill(byteArray);
            return byteArray;
        }
    }
}
