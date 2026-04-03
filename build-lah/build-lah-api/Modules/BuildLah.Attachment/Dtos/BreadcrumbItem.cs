using System;

namespace BuildLah.Attachment.Dtos
{
    public class BreadcrumbItem
    {
        public Guid? Id { get; set; }
        public string Name { get; set; }
        public bool IsRoot { get; set; }
    }
}
