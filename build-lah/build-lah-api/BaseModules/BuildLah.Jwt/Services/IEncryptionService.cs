using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Services
{
    public interface IEncryptionService
    {
        string AesAnywayDecryption(string encryptedText, string key);
        string AesAnywayEncryption(string plainText, string key);
        string AesDecryption(string encryptedText, string key, string iv);
        string AesEncryption(string plainText, string key, string iv);
        (string Key, string IVBase64) AesInitialiseKeyIV();
        string RsaDecryption(string encryptedText, string privateKey);
        string RsaEncryption(string plainText, string publicKey);
        Task RsaGenerateKeyPair(int keySize);
        string GenerateSecureToken(int length = 32);
    }
}
