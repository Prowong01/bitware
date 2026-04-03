using Azure.Storage.Blobs;
using Azure.Storage.Sas;
using BuildLah.StorageServices.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.StorageServices.Services
{
    public interface IStorageService
    {
        Task<bool> DeleteBlobsAsync(string containerName, string fileName);
        Task<(DownloadResult, byte[])> DownloadAsync(string containerName, string fileName);
        Task<IEnumerable<string>> ListBlobsAsync(string containerName);
        Task<UploadResult> UploadContentBlobAsync(string containerName, string fileName, Stream content);
        Task<UploadResult> UploadContentBlobAsync(string containerName, string fileName, string content);
        Task<UploadResult> UploadContentBlobAsync(string containerName, string fileName, Stream content, string contentType);
        Task<(SASResult, Uri)> UploadBlobWithSASAsync(string containerName, string fileName, TimeSpan? timespan = null);
        Task<(SASResult, Uri)> DownloadBlobWithAccountSASAsync(string containerName, string fileName, TimeSpan? timespan = null, string contentType = "", string downloadedFileName = null);
        Task<(SASResult, Uri)> DownloadBlobWithAccessStorePolicyAsync(string containerName, string fileName, string accessPolicyIdentifierName = null);
        Task<CopyUriResult> CopyToMultipleBlobToNewContainer(IList<SimpleFileModel> sourceFileInfos, string targetContainer);
        string ToBlobSasUrl(Uri blobUrl, BlobSasPermissions permissions = BlobSasPermissions.Read, TimeSpan? timespan = null, string newFileName = null);
        Task<(bool, BlobContainerClient)> GetBlobContainer(string containerName);
    }
}
