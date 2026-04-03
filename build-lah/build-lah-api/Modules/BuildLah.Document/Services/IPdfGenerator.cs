using BuildLah.Document.Models;

namespace BuildLah.Document.Services
{
    public interface IPdfGenerator<TDto> where TDto : class
    {
        byte[] Generate(TDto data);
        DocumentType DocumentType { get; }
    }
}
