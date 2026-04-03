using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Models
{
    public class RsaModel
    {
        private const string RSAPPRIVATEKEYKCS1HEADER = "-----BEGIN RSA PRIVATE KEY-----";
        private const string RSAPPRIVATEKEYKCS1FOOTER = "-----END RSA PRIVATE KEY-----";
        private const string RSAPUBLICKEYKCS1HEADER = "-----BEGIN RSA PUBLIC KEY-----";
        private const string RSAPUBLICKEYKCS1FOOTER = "-----END RSA PUBLIC KEY-----";
        private const int LINE_LENGTH = 64;

        /// <summary>
        /// RSA encryption using padding OaepSHA1
        /// </summary>
        /// <param name="publicKeyStringBytes"></param>
        /// <param name="text"></param>
        /// <returns></returns>
        public string Encrypt(string publicKeyStringBytes, string text)
        {
            try
            {
                using var rsa = RSA.Create();
                // pkcs#1
                rsa.ImportRSAPublicKey(Convert.FromBase64String(publicKeyStringBytes), out _);

                byte[] data = Encoding.UTF8.GetBytes(text);
                byte[] cipherText = rsa.Encrypt(data, RSAEncryptionPadding.OaepSHA1);
                return Convert.ToBase64String(cipherText);
            }
            catch (Exception)
            {
                return null;
            }
        }

        /// <summary>
        /// RSA decryption using padding OaepSHA1
        /// </summary>
        /// <param name="privateKeyStringBytes"></param>
        /// <param name="encryptedText"></param>
        /// <returns></returns>
        public string Decrypt(string privateKeyStringBytes, string encryptedText)
        {
            try
            {
                using var rsa = RSA.Create();
                rsa.ImportRSAPrivateKey(Convert.FromBase64String(privateKeyStringBytes), out _);
                byte[] data = Convert.FromBase64String(encryptedText);
                // pkcs#1
                byte[] plainTextBytes = rsa.Decrypt(data, RSAEncryptionPadding.OaepSHA1);
                return Encoding.UTF8.GetString(plainTextBytes);
            }
            catch (Exception)
            {
                return null;
            }
        }
        /// <summary>
        /// Generate private and public key pair into an pem file
        /// </summary>
        /// <param name="keysize"></param>
        /// <returns></returns>
        public async Task GenerateRsaKeyPairPemFile(int keysize)
        {
            try
            {
                using var rsa = RSA.Create(keysize);
                var rsaPrivate = rsa.ExportRSAPrivateKey();
                var rsaPublic = rsa.ExportRSAPublicKey();

                var privateKeyStringFormat = GeneratePemKey(rsaPrivate, RSAPPRIVATEKEYKCS1HEADER, RSAPPRIVATEKEYKCS1FOOTER);
                var publicKeyStringFormat = GeneratePemKey(rsaPublic, RSAPUBLICKEYKCS1HEADER, RSAPUBLICKEYKCS1FOOTER);

                // Write the specified text asynchronously to a new file
                using StreamWriter outputPrivateKeyFile = new StreamWriter(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Certificates", "privatekey.pem"));
                await outputPrivateKeyFile.WriteAsync(privateKeyStringFormat);

                using StreamWriter outputPublicKeyFile = new StreamWriter(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Certificates", "publickey.pem"));
                await outputPublicKeyFile.WriteAsync(publicKeyStringFormat);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        private string GeneratePemKey(byte[] key, string header, string footer)
        {
            var builder = new StringBuilder();
            builder.AppendLine(header);
            var base64KeyString = Convert.ToBase64String(key);
            var offset = 0;

            while (offset < base64KeyString.Length)
            {
                var lineEnd = Math.Min(offset + LINE_LENGTH, base64KeyString.Length);
                builder.AppendLine(base64KeyString.Substring(offset, lineEnd - offset));
                offset = lineEnd;
            }

            builder.Append(footer);
            return builder.ToString();
        }
    }
}
