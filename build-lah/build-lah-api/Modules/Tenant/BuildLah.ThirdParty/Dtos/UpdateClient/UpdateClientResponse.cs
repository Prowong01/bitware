using BuildLah.ThirdParty.Models;

namespace BuildLah.ThirdParty.Dtos.UpdateClient
{
    public class UpdateClientResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string? Ic { get; set; }
        public string CountryCode { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
    }
}
