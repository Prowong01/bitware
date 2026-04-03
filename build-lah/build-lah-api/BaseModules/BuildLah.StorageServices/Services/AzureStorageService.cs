using BuildLah.Library.Constants;
using BuildLah.StorageServices.Models;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Blobs.Specialized;
using Azure.Storage.Sas;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Mime;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web;

namespace BuildLah.StorageServices.Services
{
    public class AzureStorageService : IStorageService
    {
        private const string READWRITE = "rw";
        private const string READONLY = "rl";
        private const string READONLYPOLICYNAME = "ReadOnly";
        private readonly ILogger<AzureStorageService> _logger;
        private readonly BlobServiceClient _blobServiceClient;
        private const int TIMEOUT = 1; //1minute
        private readonly TimeSpan DEFAULTREADPOLICYEXPIRED = new TimeSpan(0, 60, 0); // 60 minutes
        private readonly TimeSpan DEFAULTWRITEPOLICYEXPIRED = new TimeSpan(0, 15, 0);// 15 minutes
        private readonly TimeSpan SHORTEXPIRED = new TimeSpan(0, 5, 0);// 5 minutes
        private readonly DateTimeOffset POLICYDEFAULTEXPIRED = new DateTimeOffset(new DateTime(DateTime.UtcNow.AddYears(10).Year, 12, 31, 16, 00, 00, DateTimeKind.Utc)); // TODO: update policy exipry according to project needs.
        private string _storageConnectionString;

        public AzureStorageService(
            ILogger<AzureStorageService> logger,
            IConfiguration configuration
            )
        {
            _logger = logger;
            _blobServiceClient = new BlobServiceClient(configuration.GetConnectionString(StorageConstants.StorageConnectionString));
            _storageConnectionString = configuration.GetConnectionString(StorageConstants.StorageConnectionString);
        }

        /// <summary>
        /// Azure container name must be lowercase(letters, numbers, and (-) character ) more than 3 character and lesser than 63 character
        /// </summary>
        /// <param name="containerName"></param>
        /// <returns></returns>
        private bool IsValidContainerFormat(string containerName)
        {
            //container name must be lowercase(letters, numbers, and (-) character ) more than 3 character and lesser than 63 character
            if (string.IsNullOrEmpty(containerName))
            {
                return false;
            }

            // Create a Regex  
            string pattern = @"^[a-z0-9-]{4,62}";
            Regex regex = new Regex(pattern);
            if (!regex.Match(containerName).Success)
            {
                return false;
            }
            return true;
        }
        /// <summary>
        /// Check if the container exist before call CreateContainerIfNotExistsAsync due to unnecessary exception throw in azure library when container already exist
        /// </summary>
        /// <param name="containerName"></param>
        /// <returns></returns>
        private async Task<(bool, BlobContainerClient)> CheckIfContainerExistsAsync(string containerName)
        {
            var container = _blobServiceClient.GetBlobContainerClient(containerName);
            var response = await container.ExistsAsync();
            return (response.Value, container);
        }
        private async Task<BlobContainerClient> CreateContainerIfNotExistsAsync(string containerName, PublicAccessType blobContainerPublicAccessType = PublicAccessType.None)
        {
            try
            {
                //get a BlobContainerClient
                var container = _blobServiceClient.GetBlobContainerClient(containerName);

                var containerInfo = await container.CreateIfNotExistsAsync(blobContainerPublicAccessType);
                if (containerInfo != null) // if create container then add default store policy for the first time
                {
                    var containerPolicy = await container.GetAccessPolicyAsync();
                    var policy = containerPolicy?.Value.SignedIdentifiers.FirstOrDefault(x => x.Id == READONLYPOLICYNAME);
                    // If container do not container default long read policy 
                    if (policy == null)
                    {
                        // Default create a readonly store policy
                        var signedIdentifiers = AddContainerLevelAccessPolicy(READONLYPOLICYNAME, READONLY, POLICYDEFAULTEXPIRED);
                        // Set the container's access policy.
                        await container.SetAccessPolicyAsync(accessType: blobContainerPublicAccessType, permissions: signedIdentifiers);
                    }
                }
                return container;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, ex.Message);
                return null;
            }
        }
        private async Task<(UploadResult, BlobClient)> GetBlobClientAsync(string containerName, string fileName)
        {
            if (!IsValidContainerFormat(containerName))
            {
                return (UploadResult.InvalidContainerName, null);
            }
            try
            {
                var res = await CheckIfContainerExistsAsync(containerName);
                if (!res.Item1)
                {
                    var blobContainerClient = await CreateContainerIfNotExistsAsync(containerName);
                    if (blobContainerClient == null)
                    {
                        return (UploadResult.FailedCreateContainer, null);
                    }
                }
                var container = res.Item2;
                var blobClient = container.GetBlobClient(fileName);
                return (UploadResult.Successful, blobClient);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, ex.Message);
                return (UploadResult.Failed, null);
            }
        }
        /// <summary>
        /// Each container only can have max 5 store access policy
        /// Using store policy only can revoke the sas url if it is compromised.
        /// </summary>
        /// <param name="policyId"></param>
        private List<BlobSignedIdentifier> AddContainerLevelAccessPolicy(string policyName, string permission, DateTimeOffset expiryDt)
        {
            // Create one or more stored access policies.
            return new List<BlobSignedIdentifier>
            {
                new BlobSignedIdentifier
                {
                    Id = policyName,
                    AccessPolicy = new BlobAccessPolicy
                    {
                        StartsOn = DateTimeOffset.UtcNow.AddHours(-1),
                        ExpiresOn = expiryDt,
                        Permissions = permission
                    }
                }
            };
        }
        /// <summary>
        /// Direct download blob into memory stream
        /// </summary>
        /// <param name="containerName"></param>
        /// <param name="fileName"></param>
        /// <returns></returns>
        public async Task<(DownloadResult, byte[])> DownloadAsync(string containerName, string fileName)
        {
            try
            {
                // Create the token source.
                CancellationTokenSource cts = new CancellationTokenSource();
                cts.CancelAfter(TimeSpan.FromMinutes(TIMEOUT));
                var container = _blobServiceClient.GetBlobContainerClient(containerName);
                if (container == null)
                {
                    return (DownloadResult.ContainerNotFound, null);
                }
                var blobClient = container.GetBlobClient(fileName);
                using var memoryStream = new MemoryStream();
                await blobClient.DownloadToAsync(memoryStream, cts.Token);
                return (DownloadResult.Successful, memoryStream.ToArray());
            }
            catch (TaskCanceledException)
            {
                _logger.LogError("Download blob timeout");
                return (DownloadResult.Timeout, null);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return (DownloadResult.Failed, null);
            }
        }
        public async Task<IEnumerable<string>> ListBlobsAsync(string containerName)
        {
            var container = _blobServiceClient.GetBlobContainerClient(containerName);
            if (container == null)
            {
                return null;
            }
            List<string> items = new List<string>();
            // max size by default is 5000 if need to list all blob item. please implement using AsPages E.g https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blobs-list?tabs=dotnet
            await foreach (var blobItem in container.GetBlobsAsync())
            {
                items.Add(blobItem.Name);
            }
            return items;
        }
        public async Task<UploadResult> UploadContentBlobAsync(string containerName, string fileName, Stream content)
        {
            try
            {
                // Create the token source.
                CancellationTokenSource cts = new CancellationTokenSource();
                cts.CancelAfter(TimeSpan.FromMinutes(TIMEOUT));

                var blobClientResult = await GetBlobClientAsync(containerName, fileName);
                if (blobClientResult.Item1 != UploadResult.Successful)
                {
                    return blobClientResult.Item1;
                }
                await blobClientResult.Item2.UploadAsync(content, true, cts.Token);
                return UploadResult.Successful;
            }
            catch (TaskCanceledException)
            {
                _logger.LogError("Upload blob timeout");
                return UploadResult.Timeout;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return UploadResult.Failed;
            }
        }

        public async Task<UploadResult> UploadContentBlobAsync(string containerName, string fileName, Stream content, string contentType)
        {
            try
            {
                // Create the token source.
                CancellationTokenSource cts = new CancellationTokenSource();
                cts.CancelAfter(TimeSpan.FromMinutes(TIMEOUT));

                var blobClientResult = await GetBlobClientAsync(containerName, fileName);
                if (blobClientResult.Item1 != UploadResult.Successful)
                {
                    return blobClientResult.Item1;
                }
                await blobClientResult.Item2.UploadAsync(content, new BlobHttpHeaders { ContentType = contentType });
                return UploadResult.Successful;
            }
            catch (TaskCanceledException)
            {
                _logger.LogError("Upload blob timeout");
                return UploadResult.Timeout;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return UploadResult.Failed;
            }
        }

        public async Task<UploadResult> UploadContentBlobAsync(string containerName, string fileName, string content)
        {
            try
            {
                // Create the token source.
                CancellationTokenSource cts = new CancellationTokenSource();
                cts.CancelAfter(TimeSpan.FromMinutes(TIMEOUT));

                var blobClientResult = await GetBlobClientAsync(containerName, fileName);
                if (blobClientResult.Item1 != UploadResult.Successful)
                {
                    return blobClientResult.Item1;
                }

                byte[] bytes = Encoding.UTF8.GetBytes(content);
                using var memoryStream = new MemoryStream(bytes);
                await blobClientResult.Item2.UploadAsync(memoryStream, true, cts.Token);
            }
            catch (TaskCanceledException)
            {
                _logger.LogError("Upload blob timeout");
                return UploadResult.Timeout;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return UploadResult.Failed;
            }
            return UploadResult.Successful;
        }
        public async Task<bool> DeleteBlobsAsync(string containerName, string fileName)
        {
            var container = _blobServiceClient.GetBlobContainerClient(containerName);
            if (container == null)
            {
                return false;
            }
            var blobClient = container.GetBlobClient(fileName);
            return await blobClient.DeleteIfExistsAsync();
        }
        /// <summary>
        /// Default write policy timeout timespan is 15 minutes
        /// </summary>
        /// <param name="containerName"></param>
        /// <param name="fileName"></param>
        /// <param name="timespan"></param>
        /// <returns></returns>
        public async Task<(SASResult, Uri)> UploadBlobWithSASAsync(string containerName, string fileName, TimeSpan? timespan = null)
        {
            if (!IsValidContainerFormat(containerName))
            {
                return (SASResult.InvalidContainerName, null);
            }
            //Uri is for readwrite therefore auto create container
            return await GetBlobSASUriAsync(containerName, fileName, BlobPolicy.ReadWrite, true, timespan);
        }
        /// <summary>
        /// Generate SAS policy based on access store policy
        /// </summary>
        /// <param name="containerName"></param>
        /// <param name="fileName"></param>
        /// <param name="accessPolicyIdentifierName">null value will auto use default readonly</param>
        /// <returns></returns>
        public async Task<(SASResult, Uri)> DownloadBlobWithAccessStorePolicyAsync(string containerName, string fileName, string accessPolicyIdentifierName = null)
        {
            if (string.IsNullOrEmpty(accessPolicyIdentifierName))
                accessPolicyIdentifierName = READONLYPOLICYNAME;

            // is for readonly case
            return await GetBlobSASUriAsync(containerName, fileName, accessPolicyIdentifierName, false);
        }
        /// <summary>
        /// Default read policy timeout timespan is 60 minutes
        /// </summary>
        /// <param name="containerName"></param>
        /// <param name="fileName"></param>
        /// <param name="timespan"></param>
        /// <returns></returns>
        public async Task<(SASResult, Uri)> DownloadBlobWithAccountSASAsync(string containerName, string fileName, TimeSpan? timespan = null, string contentType = "", string downloadedFileName = null)
        {
            return await GetBlobSASUriAsync(containerName, fileName, BlobPolicy.ReadOnly, false, timespan, contentType, downloadedFileName);
        }
        /// <summary>
        /// Sas using store policy
        /// </summary>
        /// <param name="containerName"></param>
        /// <param name="fileName"></param>
        /// <param name="accessPolicyIdentifierName"></param>
        /// <param name="IsAutoCreateContainer"></param>
        /// <returns></returns>
        private async Task<(SASResult, Uri)> GetBlobSASUriAsync(string containerName, string fileName, string accessPolicyIdentifierName, bool IsAutoCreateContainer)
        {
            try
            {
                var res = await CheckIfContainerExistsAsync(containerName);
                if (!res.Item1)
                {
                    if (IsAutoCreateContainer)
                    {
                        var blobContainerClient = await CreateContainerIfNotExistsAsync(containerName);
                        if (blobContainerClient == null)
                        {
                            return (SASResult.FailedCreateContainer, null);
                        }
                    }
                    else
                    {
                        return (SASResult.ContainerNotFound, null);
                    }
                }
                var container = res.Item2;
                var blobClient = container.GetBlobClient(fileName);
                if (blobClient.CanGenerateSasUri)
                {
                    // Create BlobSasBuilder and specify parameters
                    BlobSasBuilder sasBuilder = new BlobSasBuilder()
                    {
                        // with no url in a client to read from, container and blob name must be provided if applicable
                        BlobContainerName = containerName,
                        BlobName = blobClient.Name,
                        Resource = "b",  // blob
                        Identifier = accessPolicyIdentifierName // access policy name
                    };

                    Uri sasUri = blobClient.GenerateSasUri(sasBuilder);
                    return (SASResult.Successful, sasUri);
                }
                return (SASResult.FailedGenerateSasUri, null);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return (SASResult.Failed, null);
            }
        }
        /// <summary>
        /// Sas using account key sas
        /// </summary>
        /// <param name="containerName"></param>
        /// <param name="fileName"></param>
        /// <param name="policy"></param>
        /// <param name="IsAutoCreateContainer"></param>
        /// <param name="timespan"></param>
        /// <returns></returns>
        private async Task<(SASResult, Uri)> GetBlobSASUriAsync(string containerName, string fileName, BlobPolicy policy, bool IsAutoCreateContainer, TimeSpan? timespan = null, string contentType = "", string downloadedFileName = null)
        {
            try
            {
                var res = await CheckIfContainerExistsAsync(containerName);
                if (!res.Item1)
                {
                    if (IsAutoCreateContainer)
                    {
                        var blobContainerClient = await CreateContainerIfNotExistsAsync(containerName);
                        if (blobContainerClient == null)
                        {
                            return (SASResult.FailedCreateContainer, null);
                        }
                    }
                    else
                    {
                        return (SASResult.ContainerNotFound, null);
                    }
                }
                var container = res.Item2;
                var blobClient = container.GetBlobClient(fileName);
                if (blobClient.CanGenerateSasUri)
                {
                    // Create BlobSasBuilder and specify parameters
                    BlobSasBuilder sasBuilder = new BlobSasBuilder()
                    {
                        // with no url in a client to read from, container and blob name must be provided if applicable
                        BlobContainerName = containerName,
                        BlobName = blobClient.Name,
                        ContentDisposition = downloadedFileName == null ? null : $"attachment; filename = {downloadedFileName}",
                        Resource = "b" // blob
                    };

                    if (!string.IsNullOrEmpty(contentType))
                        sasBuilder.ContentType = contentType;

                    //Account key sas 
                    SetPermission(sasBuilder, policy, timespan);
                    Uri sasUri = blobClient.GenerateSasUri(sasBuilder);
                    return (SASResult.Successful, sasUri);
                }
                return (SASResult.FailedGenerateSasUri, null);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return (SASResult.Failed, null);
            }
        }
        /// <summary>
        /// It is Account Key SAS
        /// Only suitable for short expiration duration as the SAS url generated cannot be revoked
        /// </summary>
        /// <param name="sasBuilder"></param>
        /// <param name="policy"></param>
        /// <param name="timespan"></param>
        private void SetPermission(BlobSasBuilder sasBuilder, BlobPolicy policy, TimeSpan? timespan = null)
        {

            switch (policy)
            {
                case BlobPolicy.ReadOnly:
                    sasBuilder.ExpiresOn = timespan.HasValue ? DateTimeOffset.UtcNow.Add(timespan.Value) : DateTimeOffset.UtcNow.Add(DEFAULTREADPOLICYEXPIRED);
                    sasBuilder.SetPermissions(BlobSasPermissions.Read);
                    break;
                case BlobPolicy.ReadWrite:
                    sasBuilder.ExpiresOn = timespan.HasValue ? DateTimeOffset.UtcNow.Add(timespan.Value) : DateTimeOffset.UtcNow.Add(DEFAULTWRITEPOLICYEXPIRED);
                    sasBuilder.SetPermissions(BlobSasPermissions.Read | BlobSasPermissions.Write);
                    break;
            }
        }

        public async Task<CopyUriResult> CopyToMultipleBlobToNewContainer(IList<SimpleFileModel> sourceFileInfos, string targetContainer)
        {
            try
            {
                List<Task> taskList = new List<Task>();
                BlobContainerClient targetContainerClient = null;
                targetContainerClient = await CreateContainerIfNotExistsAsync(targetContainer);
                if (targetContainerClient == null)
                {
                    return (CopyUriResult.FailedCreateContainer);
                }

                foreach (SimpleFileModel file in sourceFileInfos)
                {
                    var targetBlobClient = targetContainerClient.GetBlobClient(file.Filename);
                    // copy directly internally within azure storage
                    var task = targetBlobClient.StartCopyFromUriAsync(file.CloudBlobUri);
                    taskList.Add(task);
                }

                // wait all concurrent copy done
                await Task.WhenAll(taskList);
                return CopyUriResult.Successful;
            }
            catch (TaskCanceledException)
            {
                _logger.LogError("Copy blob uri to container timeout");
                return CopyUriResult.Timeout;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message);
                return CopyUriResult.Failed;
            }
        }

        public string ToBlobSasUrl(Uri blobUrl, BlobSasPermissions permissions = BlobSasPermissions.Read, TimeSpan? timespan = null, string newFileName = null)
        {
            var blobUriBuilder = new BlobUriBuilder(blobUrl);
            var blobSasBuilder = GetBlobSasBuilder(blobUriBuilder.BlobContainerName, blobUriBuilder.BlobName, permissions, timespan);

            if (newFileName != null)
            {
                blobSasBuilder.ContentDisposition = $"inline; filename = {newFileName}";
            }

            var container = new BlobContainerClient(_storageConnectionString, blobUriBuilder.BlobContainerName);
            var blob = container.GetBlobClient(blobUriBuilder.BlobName);

            return blob.GenerateSasUri(blobSasBuilder).ToString();
        }

        private BlobSasBuilder GetBlobSasBuilder(string containerName, string fileName, BlobSasPermissions permissions = BlobSasPermissions.Read, TimeSpan? timespan = null)
        {
            if (!timespan.HasValue)
            {
                timespan = GetBlobSasTimeSpan(permissions);
            }

            var sasBuilder = new BlobSasBuilder()
            {
                BlobContainerName = containerName,
                BlobName = fileName,
                Resource = "b",
                ExpiresOn = DateTimeOffset.UtcNow.Add(timespan.Value),
                Protocol = SasProtocol.Https,
            };

            sasBuilder.SetPermissions(permissions);

            return sasBuilder;
        }

        private TimeSpan GetBlobSasTimeSpan(BlobSasPermissions permissions)
        {
            if (permissions.HasFlag(BlobSasPermissions.Add)
                || permissions.HasFlag(BlobSasPermissions.Create)
                || permissions.HasFlag(BlobSasPermissions.Write)
                || permissions.HasFlag(BlobSasPermissions.Delete)
                || permissions.HasFlag(BlobSasPermissions.DeleteBlobVersion)
                || permissions.HasFlag(BlobSasPermissions.Execute)
                || permissions.HasFlag(BlobSasPermissions.Move)
                || permissions.HasFlag(BlobSasPermissions.Tag))
            {
                return DEFAULTWRITEPOLICYEXPIRED;
            }

            return DEFAULTREADPOLICYEXPIRED;
        }

        public async Task<(bool, BlobContainerClient)> GetBlobContainer(string containerName)
        {
            var container = _blobServiceClient.GetBlobContainerClient(containerName);
            var response = await container.ExistsAsync();
            return (response.Value, container);
        }
    }
}
