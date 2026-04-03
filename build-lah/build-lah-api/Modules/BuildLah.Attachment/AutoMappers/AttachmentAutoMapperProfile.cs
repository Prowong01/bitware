using AutoMapper;
using BuildLah.Attachment.Domains;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using System;

namespace BuildLah.Attachment.AutoMappers
{
    public class AttachmentAutoMapperProfile : Profile
    {
        public AttachmentAutoMapperProfile()
        {
            CreateMap<CreateFolderRequest, Folder>();

            CreateMap<Folder, FolderResponse>();

            CreateMap<Folder, FolderTreeNode>();

            CreateMap<CreateAttachmentRequest, Domains.Attachment>();

            CreateMap<Domains.Attachment, AttachmentResponse>()
                .ForMember(dest => dest.FileName, opt => opt.MapFrom(src => src.OriginalFileName ?? src.FileName))
                .ForMember(dest => dest.FolderName, opt => opt.MapFrom(src => src.Folder != null ? src.Folder.Name : null));
        }
    }
}