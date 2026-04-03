namespace BuildLah.Lead.Models
{
    public class CreatePropertyRequest
    {
        public string PropertyName { get; set; }
        public string Address { get; set; }
        public string Country { get; set; }
        public string PostCode { get; set; }
        public string City { get; set; }
        public string State { get; set; }
    }
}