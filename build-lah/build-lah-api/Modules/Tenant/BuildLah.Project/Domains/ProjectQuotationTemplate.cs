using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Domains
{
    public class ProjectQuotationTemplate : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string TemplateName { get; set; }
        public string TemplateContent { get; set; } 
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
