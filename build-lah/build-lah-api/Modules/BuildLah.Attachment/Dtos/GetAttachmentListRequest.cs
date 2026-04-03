using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Attachment.Models;

namespace BuildLah.Attachment.Dtos
{
    public class GetAttachmentListRequest
    {
        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
    }
}
