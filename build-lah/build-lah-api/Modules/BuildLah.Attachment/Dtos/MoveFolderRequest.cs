using System;

namespace BuildLah.Attachment.Dtos
{
    public class MoveFolderRequest
    {
        /// <summary>
        /// Target parent folder ID - null to move to root
        /// </summary>
        public Guid? TargetParentFolderId { get; set; }
    }
}
