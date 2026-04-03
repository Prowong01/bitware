using BuildLah.Lead.Models;
using BuildLah.Attachment.Dtos;

namespace BuildLah.Lead.Models
{
    public class GetLeadResponse
    {
        public Guid Id { get; set; }
        public LeadSource Source { get; set; }
        public string SourceDisplayName { get; set; }
        public PropertyType PropertyType { get; set; }
        public string PropertyTypeDisplayName { get; set; }
        public GetPropertyResponse Property { get; set; }
        public decimal Budget { get; set; }
        public LeadStatus Status { get; set; }
        public string StatusDisplayName { get; set; }
        public string Remark { get; set; }
        public GetHandlerResponse Handler { get; set; }
        public GetClientResponse Client { get; set; }
        public int ActivitiesCount { get; set; }
        
        //// Attachment counts (for summary)
        //public int FilesCount { get; set; }
        //public int PhotosCount { get; set; }
        //public int AllPhotosCount { get; set; }
        //public int AllDocumentsCount { get; set; }
        //public int AllAttachmentsCount { get; set; }
        
        //// Attachment details (actual objects) - separated by type
        //public List<AttachmentResponse> AllPhotos { get; set; } = new List<AttachmentResponse>();
        //public List<AttachmentResponse> AllDocuments { get; set; } = new List<AttachmentResponse>();
        
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
    
    public class GetPropertyResponse
    {
        public Guid Id { get; set; }
        public string PropertyName { get; set; }
        public string Address { get; set; }
        public string Country { get; set; }
        public string PostCode { get; set; }
        public string City { get; set; }
        public string State { get; set; }
    }
    
    public class GetHandlerResponse
    {
        public Guid Id { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
    }
    
    public class GetClientResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Ic { get; set; }
        public string PhoneNumber { get; set; }
    }
}