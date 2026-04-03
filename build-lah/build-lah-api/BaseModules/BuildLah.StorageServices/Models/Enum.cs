using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.StorageServices.Models
{
    public enum BlobPolicy
    {
        List,
        ReadOnly,
        WriteOnly,
        ReadWrite,
        Delete
    }

    public enum UploadResult
    {
        Successful,
        Failed,
        FailedCreateContainer,
        Timeout,
        InvalidContainerName,
    }

    public enum DownloadResult
    {
        Successful,
        Failed,
        ContainerNotFound,
        Timeout,
    }

    public enum SASResult
    {
        Successful,
        Failed,
        FailedGenerateSasUri,
        FailedCreateContainer,
        Timeout,
        InvalidContainerName,
        ContainerNotFound
    }

    public enum CopyUriResult
    {
        Successful,
        Failed,
        Timeout,
        FailedCreateContainer
    }
}
