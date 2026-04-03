using BuildLah.Commons;
using BuildLah.Inventory.Dtos;
using BuildLah.Library.Core;
using BuildLah.ThirdParty.Dtos.CreateCatalogue;
using BuildLah.ThirdParty.Dtos.CreateClient;
using BuildLah.ThirdParty.Dtos.CreateVendorFeedback;
using BuildLah.ThirdParty.Dtos.CreateVendorSupplier;
using BuildLah.ThirdParty.Dtos.GetCatalogueById;
using BuildLah.ThirdParty.Dtos.GetCatalogueList;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackById;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackList;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierById;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierList;
using BuildLah.ThirdParty.Dtos.UpdateCatalogue;
using BuildLah.ThirdParty.Dtos.UpdateClient;
using BuildLah.ThirdParty.Dtos.UpdateVendorFeedback;
using BuildLah.ThirdParty.Dtos.UpdateVendorSupplier;
using BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.ThirdParty.Services
{
    public interface IThirdPartyService
    {
        //client related methods
        public Task<ServiceResponse<CreateClientResponse>> CreateClientAsync(CreateClientRequest request);
        public Task<ServiceResponse<UpdateClientResponse>> UpdateClientAsync(UpdateClientRequest request);

        //vendor supplier related methods
        public Task<ServiceResponse<CreateVendorSupplierResponse>> CreateVendorSupplierAsync(CreateVendorSupplierRequest request);
        public Task<ServiceResponse<UpdateVendorSupplierResponse>> UpdateVendorSupplierAsync(UpdateVendorSupplierRequest request);
        public Task<ServiceResponse<bool>> DeleteVendorSupplierAsync(Guid vendorSupplierId);
        public Task<ServiceResponse<PagedList<VendorSupplierListItem>>> GetVendorSupplierListAsync(GetVendorSupplierListRequest request);
        public Task<ServiceResponse<List<VendorSupplierListItem>>> GetAllVendorSuppliersAsync();
        public Task<ServiceResponse<GetVendorSupplierByIdResponse>> GetVendorSupplierByIdAsync(Guid id);
        Task<ServiceResponse<byte[]>> ExportVendorSuppliers(GetVendorSupplierListRequest request);
        Task<ServiceResponse<List<GetCategoryResponse>>> GetVendorCategoriesAsync(Guid vendorId);

        //catalogue related methods
        public Task<ServiceResponse<CreateCatalogueResponse>> CreateCatalogueAsync(CreateCatalogueRequest request, string tenantId, string userId, string userFullName);
        public Task<ServiceResponse<UpdateCatalogueResponse>> UpdateCatalogueAsync(UpdateCatalogueRequest request, string tenantId, string userId, string userFullName);
        public Task<ServiceResponse<bool>> DeleteCatalogueAsync(Guid catalogueId);
        public Task<ServiceResponse<BulkDeleteCataloguesResponse>> BulkDeleteCataloguesAsync(BulkDeleteCataloguesRequest request);
        public Task<ServiceResponse<PagedList<CatalogueListItem>>> GetCatalogueListAsync(GetCatalogueListRequest request);
        public Task<ServiceResponse<GetCatalogueByIdResponse>> GetCatalogueByIdAsync(Guid id);

        //vendor feedback related methods
        public Task<ServiceResponse<CreateVendorFeedbackResponse>> CreateVendorFeedbackAsync(CreateVendorFeedbackRequest request, Guid userId);
        public Task<ServiceResponse<UpdateVendorFeedbackResponse>> UpdateVendorFeedbackAsync(UpdateVendorFeedbackRequest request, Guid userId, bool isAdmin);
        public Task<ServiceResponse<bool>> DeleteVendorFeedbackAsync(Guid feedbackId, Guid userId, bool isAdmin);
        public Task<ServiceResponse<PagedList<VendorFeedbackListItem>>> GetVendorFeedbackListAsync(GetVendorFeedbackListRequest request);
        public Task<ServiceResponse<GetVendorFeedbackByIdResponse>> GetVendorFeedbackByIdAsync(Guid id);
    }
}