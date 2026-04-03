using BuildLah.ThirdParty.Models;

namespace BuildLah.ThirdParty.Dtos.CreateClient
{
    public class CreateClientResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Ic { get; set; }
        public string CountryCode { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
    }
}
