using System;

namespace BuildLah.Tenant.Dtos
{
    public class UpdateCompanyProfileRequest
    {
        public Guid? LogoAttachmentId { get; set; }
        public string CompanyName { get; set; }
        public string CompanyRegistrationNumber { get; set; }
        public string EmailAddress { get; set; }
        public string ContactNumber { get; set; }
        public string CompanyAddress { get; set; }
        public string Currency { get; set; }
    }
}
