using BuildLah.Api.Attributes;
using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Library.Extensions;
using BuildLah.Document.Services;
using BuildLah.Payment.Services;
using BuildLah.Project.Dtos;
using BuildLah.Project.Services;
using BuildLah.Tenant.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/payment")]
    [Authorize]
    [ApiController]
    public class PaymentController : BaseApiController
    {
        private readonly IPaymentService _paymentService;
        private readonly IPaymentTermService _paymentTermService;
        private readonly IClientInvoiceService _clientInvoiceService;
        private readonly IClientPaymentService _clientPaymentService;
        private readonly IVendorInvoiceService _vendorInvoiceService;
        private readonly IVendorPaymentService _vendorPaymentService;
        private readonly IProjectService _projectService;
        private readonly ITenantWorkContext _workContext;
        private readonly IDocumentService _documentService;

        public PaymentController(
            IPaymentService paymentService,
            IPaymentTermService paymentTermService,
            IClientInvoiceService clientInvoiceService,
            IClientPaymentService clientPaymentService,
            IVendorInvoiceService vendorInvoiceService,
            IVendorPaymentService vendorPaymentService,
            IProjectService projectService,
            ITenantWorkContext workContext,
            IDocumentService documentService
            )
        {
            _paymentService = paymentService;
            _paymentTermService = paymentTermService;
            _clientInvoiceService = clientInvoiceService;
            _clientPaymentService = clientPaymentService;
            _vendorInvoiceService = vendorInvoiceService;
            _vendorPaymentService = vendorPaymentService;
            _projectService = projectService;
            _workContext = workContext;
            _documentService = documentService;
        }

        #region Payment Term Endpoints

        [HttpGet]
        [Route("terms")]
        public async Task<IActionResult> GetPaymentTerms()
        {
            var response = await _paymentTermService.GetAllPaymentTermsAsync();
            return Result(response);
        }

        /// <summary>
        /// Create a new payment term
        /// </summary>
        /// <param name="request">Payment term creation details</param>
        /// <returns>Created payment term information</returns>
        [HttpPost]
        [Route("terms")]
        public async Task<IActionResult> CreatePaymentTerm([FromBody] CreatePaymentTermRequest request)
        {
            var result = await _paymentTermService.CreatePaymentTermAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get payment term by ID
        /// </summary>
        /// <param name="id">Payment term ID</param>
        /// <returns>Payment term details with stage information and active project count</returns>
        [HttpGet("terms/{id}")]
        public async Task<IActionResult> GetPaymentTermById(Guid id)
        {
            var result = await _paymentTermService.GetPaymentTermByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Update an existing payment term
        /// </summary>
        /// <param name="id">Payment term ID</param>
        /// <param name="request">Updated payment term properties</param>
        /// <returns>Updated payment term information</returns>
        [HttpPut("terms/{id}")]
        public async Task<IActionResult> UpdatePaymentTerm(Guid id, [FromBody] UpdatePaymentTermRequest request)
        {
            var result = await _paymentTermService.UpdatePaymentTermAsync(id, request);
            return Result(result);
        }

        /// <summary>
        /// Delete a payment term (soft delete)
        /// </summary>
        /// <param name="id">Payment term ID</param>
        /// <returns>Success status</returns>
        [HttpDelete("terms/{id}")]
        public async Task<IActionResult> DeletePaymentTerm(Guid id)
        {
            var result = await _paymentTermService.DeletePaymentTermAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Duplicate an existing payment term
        /// </summary>
        /// <param name="id">Payment term ID to duplicate</param>
        /// <returns>Newly created duplicate payment term</returns>
        [HttpPost("terms/{id}/duplicate")]
        public async Task<IActionResult> DuplicatePaymentTerm(Guid id)
        {
            var result = await _paymentTermService.DuplicatePaymentTermAsync(id);
            return Result(result);
        }

        #endregion

        #region Client Invoice Endpoints

        /// <summary>
        /// Get the next available payment stage for invoice creation
        /// Returns stage details, suggested amount, and payment status
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Next invoice stage information or indication that all stages are paid</returns>
        [HttpGet("projects/{projectId}/next-invoice-stage")]
        public async Task<IActionResult> GetNextInvoiceStage(Guid projectId)
        {
            var result = await _clientInvoiceService.GetNextInvoiceStageAsync(projectId);
            return Result(result);
        }

        /// <summary>
        /// Manually create a client invoice for a specific payment stage
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Invoice creation details including amount, due date, and optional initial payment</param>
        /// <returns>Created invoice details</returns>
        [HttpPost("projects/{projectId}/invoices")]
        public async Task<IActionResult> CreateClientInvoice(Guid projectId, [FromBody] CreateClientInvoiceRequest request)
        {
            var result = await _clientInvoiceService.CreateClientInvoiceAsync(projectId, request);
            return Result(result);
        }

        /// <summary>
        /// Get invoice by ID
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Invoice ID</param>
        /// <returns>Invoice details with payments</returns>
        [HttpGet("projects/{projectId}/invoices/{invoiceId}")]
        public async Task<IActionResult> GetClientInvoiceById(Guid projectId, Guid invoiceId)
        {
            var result = await _clientInvoiceService.GetClientInvoiceByIdAsync(invoiceId);
            return Result(result);
        }

        /// <summary>
        /// Get all invoices with filtering and pagination
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Filter and pagination parameters</param>
        /// <returns>Paged list of invoices</returns>
        [HttpGet("projects/{projectId}/invoices")]
        public async Task<IActionResult> GetClientInvoiceListingByProject(Guid projectId, [FromQuery] GetClientInvoicesRequest request)
        {
            var result = await _clientInvoiceService.GetClientInvoiceListingByProjectAsync(projectId, request);
            return Result(result);
        }

        /// <summary>
        /// Get the current active issued client invoice for payment
        /// Returns the most recent invoice with Issued or PartiallyPaid status
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Current active client invoice</returns>
        [HttpGet("projects/{projectId}/invoices/current")]
        public async Task<IActionResult> GetCurrentActiveInvoice(Guid projectId)
        {
            var result = await _clientInvoiceService.GetCurrentActiveInvoiceAsync(projectId);
            return Result(result);
        }

        /// <summary>
        /// Update a draft invoice (only draft invoices can be updated)
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Invoice ID</param>
        /// <param name="request">Updated invoice properties</param>
        /// <returns>Updated invoice details</returns>
        [HttpPut("projects/{projectId}/invoices/{invoiceId}")]
        public async Task<IActionResult> UpdateDraftInvoice(Guid projectId, Guid invoiceId, [FromBody] UpdateClientInvoiceRequest request)
        {
            var result = await _clientInvoiceService.UpdateDraftInvoiceAsync(invoiceId, request);
            return Result(result);
        }

        /// <summary>
        /// Issue an invoice to client (change status from Draft to Issued)
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Invoice ID</param>
        /// <param name="request">Issue date and due date</param>
        /// <returns>Issued invoice details</returns>
        [HttpPost("projects/{projectId}/invoices/{invoiceId}/issue")]
        public async Task<IActionResult> IssueInvoice(Guid projectId, Guid invoiceId)
        {
            var result = await _clientInvoiceService.IssueInvoiceAsync(invoiceId);
            return Result(result);
        }

        /// <summary>
        /// Void an invoice (cannot void fully paid invoices or invoices with payments)
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Invoice ID</param>
        /// <param name="request">Void reason</param>
        /// <returns>Voided invoice details</returns>
        [HttpPost("projects/{projectId}/invoices/{invoiceId}/void")]
        public async Task<IActionResult> VoidInvoice(Guid projectId, Guid invoiceId, [FromBody] VoidInvoiceRequest request)
        {
            var result = await _clientInvoiceService.VoidInvoiceAsync(invoiceId, request);
            return Result(result);
        }

        #endregion

        #region Client Payment Endpoints

        /// <summary>
        /// Record a payment against an invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Client invoice ID</param>
        /// <param name="request">Payment details</param>
        /// <returns>Payment record with updated invoice status</returns>
        [HttpPost("projects/{projectId}/invoices/{invoiceId}/payments")]
        public async Task<IActionResult> CreatePayment(Guid projectId, Guid invoiceId, [FromForm] CreateClientPaymentRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _clientPaymentService.CreateClientPaymentAsync(userId, invoiceId, request, tenantId, userFullName);
            return Result(result);
        }

        /// <summary>
        /// Get a single payment by ID
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Invoice ID</param>
        /// <param name="paymentId">Payment ID</param>
        /// <returns>Payment details</returns>
        [HttpGet("projects/{projectId}/invoices/{invoiceId}/payments/{paymentId}")]
        public async Task<IActionResult> GetPaymentById(Guid projectId, Guid invoiceId, Guid paymentId)
        {
            var result = await _clientPaymentService.GetPaymentByIdAsync(paymentId);
            return Result(result);
        }

        /// <summary>
        /// Get all client payments for a specific invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Client Invoice ID</param>
        /// <param name="request">Filter and pagination parameters</param>
        /// <returns>Paginated list of payments for the invoice</returns>
        [HttpGet("projects/{projectId}/invoices/{invoiceId}/payments")]
        public async Task<IActionResult> GetClientPaymentListingByInvoiceId(Guid projectId, Guid invoiceId, [FromQuery] GetClientPaymentsRequest request)
        {
            var result = await _clientPaymentService.GetClientPaymentListingAsync(invoiceId, request);
            return Result(result);
        }

        /// <summary>
        /// Void a payment and recalculate invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="invoiceId">Invoice ID</param>
        /// <param name="paymentId">Payment ID</param>
        /// <returns>Success status</returns>
        [HttpPost("projects/{projectId}/invoices/{invoiceId}/payments/{paymentId}/void")]
        public async Task<IActionResult> VoidPayment(Guid projectId, Guid invoiceId, Guid paymentId, [FromBody] VoidPaymentRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _clientPaymentService.VoidPaymentAsync(userId, paymentId, request);
            return Result(result);
        }

        #endregion

        #region Statement of Account

        /// <summary>
        /// Get Statement of Account for a project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>SOA with contract value, VOs, payment schedule breakdown, and payment due summary</returns>
        [HttpGet("projects/{projectId}/soa")]
        public async Task<IActionResult> GetStatementOfAccount(Guid projectId)
        {
            var result = await _paymentService.GetStatementOfAccountAsync(projectId);
            return Result(result);
        }

        /// <summary>
        /// Export Statement of Account as PDF
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>PDF file</returns>
        [HttpGet("projects/{projectId}/soa/pdf")]
        public async Task<IActionResult> ExportStatementOfAccountPdf(Guid projectId)
        {
            var result = await _documentService.GenerateSoaPdfAsync(projectId);

            if (result.Result == Commons.Result.Succeeded && result.Data != null)
            {
                var fileName = $"SOA_{projectId}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";
                return File(result.Data, "application/pdf", fileName);
            }

            return Result(result);
        }

        #endregion

        #region Vendor Invoice Endpoints

        /// <summary>
        /// Create a new vendor invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Vendor invoice details</param>
        [HttpPost("projects/{projectId}/vendor-invoices")]
        public async Task<IActionResult> CreateVendorInvoice(Guid projectId, [FromForm] CreateVendorInvoiceRequest request)
        {
            var userId = _workContext.GetCurrentUserId();
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _vendorInvoiceService.CreateVendorInvoiceAsync(projectId, request, tenantId, userId, userFullName);
            return Result(result);
        }

        /// <summary>
        /// Get vendor invoice by ID
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="id">Vendor invoice ID</param>
        [HttpGet("projects/{projectId}/vendor-invoices/{id}")]
        public async Task<IActionResult> GetVendorInvoiceById(Guid projectId, Guid id)
        {
            var result = await _vendorInvoiceService.GetVendorInvoiceByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Get all vendor invoices with filters
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Filter and pagination parameters</param>
        [HttpGet("projects/{projectId}/vendor-invoices")]
        public async Task<IActionResult> GetAllVendorInvoices(Guid projectId, [FromQuery] GetVendorInvoicesRequest request)
        {
            var result = await _vendorInvoiceService.GetAllVendorInvoicesAsync(projectId, request);
            return Result(result);
        }

        /// <summary>
        /// Get the current active issued vendor invoice for payment
        /// Returns the most recent vendor invoice with Issued or PartiallyPaid status
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Current active vendor invoice</returns>
        [HttpGet("projects/{projectId}/vendor-invoices/current")]
        public async Task<IActionResult> GetCurrentActiveVendorInvoice(Guid projectId)
        {
            var result = await _vendorInvoiceService.GetCurrentActiveInvoiceAsync(projectId);
            return Result(result);
        }

        /// <summary>
        /// Update vendor invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="id">Vendor invoice ID</param>
        /// <param name="request">Updated vendor invoice details</param>
        [HttpPut("projects/{projectId}/vendor-invoices/{id}")]
        public async Task<IActionResult> UpdateVendorInvoice(Guid projectId, Guid id, [FromForm] UpdateVendorInvoiceRequest request)
        {
            var userId = _workContext.GetCurrentUserId();
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _vendorInvoiceService.UpdateVendorInvoiceAsync(id, request, tenantId, userId, userFullName);
            return Result(result);
        }

        /// <summary>
        /// Issue vendor invoice (change status from Draft to Issued)
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="id">Vendor invoice ID</param>
        /// <returns>Issued vendor invoice details</returns>
        [HttpPost("projects/{projectId}/vendor-invoices/{id}/issue")]
        public async Task<IActionResult> IssueVendorInvoice(Guid projectId, Guid id)
        {
            var result = await _vendorInvoiceService.IssueVendorInvoiceAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Void vendor invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="id">Vendor invoice ID</param>
        [HttpPost("projects/{projectId}/vendor-invoices/{id}/void")]
        public async Task<IActionResult> VoidVendorInvoice(Guid projectId, Guid id, [FromBody] VoidInvoiceRequest request)
        {
            var result = await _vendorInvoiceService.VoidVendorInvoiceAsync(id, request);
            return Result(result);
        }

        /// <summary>
        /// Get vendor invoice listing by vendor ID (across all projects)
        /// </summary>
        /// <param name="request">Filter and pagination parameters</param>
        [HttpGet("vendor-invoices")]
        public async Task<IActionResult> GetVendorInvoiceListingByVendorId([FromQuery] GetVendorInvoicesByVendorIdRequest request)
        {
            var result = await _vendorInvoiceService.GetVendorInvoiceListingByVendorIdAsync(request);
            return Result(result);
        }

        #endregion

        #region Vendor Payment Endpoints

        /// <summary>
        /// Record a payment to vendor
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="vendorInvoiceId">Vendor invoice ID</param>
        /// <param name="request">Payment details</param>
        [HttpPost("projects/{projectId}/vendor-invoices/{vendorInvoiceId}/payments")]
        public async Task<IActionResult> CreateVendorPayment(Guid projectId, Guid vendorInvoiceId, [FromForm] CreateVendorPaymentRequest request)
        {
            var userId = _workContext.GetCurrentUserId();
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _vendorPaymentService.CreateVendorPaymentAsync(vendorInvoiceId, request, tenantId, userId, userFullName);
            return Result(result);
        }

        /// <summary>
        /// Get vendor payment by ID
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="vendorInvoiceId">Vendor invoice ID</param>
        /// <param name="id">Vendor payment ID</param>
        [HttpGet("projects/{projectId}/vendor-invoices/{vendorInvoiceId}/payments/{id}")]
        public async Task<IActionResult> GetVendorPaymentById(Guid projectId, Guid vendorInvoiceId, Guid id)
        {
            var result = await _vendorPaymentService.GetVendorPaymentByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Get all vendor payments for a specific invoice
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="vendorInvoiceId">Vendor Invoice ID</param>
        /// <param name="request">Filter and pagination parameters</param>
        /// <returns>Paginated list of payments for the invoice</returns>
        [HttpGet("projects/{projectId}/vendor-invoices/{vendorInvoiceId}/payments")]
        public async Task<IActionResult> GetAllVendorPayments(Guid projectId, Guid vendorInvoiceId, [FromQuery] GetVendorPaymentsRequest request)
        {
            var result = await _vendorPaymentService.GetVendorPaymentListingAsync(vendorInvoiceId, request);
            return Result(result);
        }

        /// <summary>
        /// Void vendor payment
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="vendorInvoiceId">Vendor invoice ID</param>
        /// <param name="id">Vendor payment ID</param>
        [HttpPost("projects/{projectId}/vendor-invoices/{vendorInvoiceId}/payments/{id}/void")]
        public async Task<IActionResult> VoidVendorPayment(Guid projectId, Guid vendorInvoiceId, Guid id, [FromBody] VoidPaymentRequest request)
        {
            var result = await _vendorPaymentService.VoidVendorPaymentAsync(id, request);
            return Result(result);
        }

        #endregion

        #region Analytics & Dashboard Endpoints

        /// <summary>
        /// Get portfolio dashboard with payment metrics
        /// - Regular users: See only assigned projects
        /// - Admin users: See all projects
        /// </summary>
        [HttpGet]
        [Route("portfolio")]
        public async Task<IActionResult> GetPortfolioDashboard()
        {
            var userId = Guid.Parse(_workContext.GetCurrentUserId());
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());
            var result = await _paymentService.GetPortfolioDashboardAsync(userId, isAdmin);
            return Result(result);
        }

        /// <summary>
        /// Get portfolio dashboard for a specific user's assigned projects (Admin only)
        /// Allows admin to view what a specific user sees (their assigned projects only)
        /// </summary>
        [HttpGet]
        [Route("portfolio/user/{userId}")]
        [AuthorizeRoles(RoleSystemName.Admin)]
        public async Task<IActionResult> GetPortfolioDashboardForUser(Guid userId)
        {
            // View assigned projects for this specific user (isAdmin = false)
            var result = await _paymentService.GetPortfolioDashboardAsync(userId, false);
            return Result(result);
        }

        /// <summary>
        /// Get single project dashboard with detailed metrics
        /// </summary>
        /// <param name="projectId">Project ID</param>
        [HttpGet("projects/{projectId}/dashboard")]
        public async Task<IActionResult> GetProjectDashboard(Guid projectId)
        {
            var userId = Guid.Parse(_workContext.GetCurrentUserId());
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());
            var result = await _paymentService.GetProjectDashboardAsync(projectId, userId, isAdmin);
            return Result(result);
        }

        /// <summary>
        /// Get single project dashboard for a specific user (Admin only)
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="userId">User ID</param>
        [HttpGet("projects/{projectId}/dashboard/user/{userId}")]
        [AuthorizeRoles(RoleSystemName.Admin)]
        public async Task<IActionResult> GetProjectDashboardForUser(Guid projectId, Guid userId)
        {
            var result = await _paymentService.GetProjectDashboardAsync(projectId, userId, true); // Always admin for this endpoint
            return Result(result);
        }

        /// <summary>
        /// Get Profit Margin Summary with comprehensive P&L tracking
        /// Returns detailed category breakdown with estimated vs actual profit comparison
        /// Includes: Quotation Value, Budgeted Cost, Vendor Quote, Budget Status, Incurred Cost, Profit, Margin %
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Profit margin summary with category-level breakdown</returns>
        [HttpGet("projects/{projectId}/profit-margin")]
        public async Task<IActionResult> GetProfitMarginDetail(Guid projectId)
        {
            var result = await _projectService.GetProfitMarginDetailAsync(projectId);
            return Result(result);
        }

        /// <summary>
        /// Update vendor quote received amount for a project category
        /// Used for budget variance tracking in Profit Margin Summary
        /// Allows users to input expected vendor quotes before actual invoices are recorded
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="categoryId">Category ID</param>
        /// <param name="request">Vendor quote update request</param>
        /// <returns>Success status</returns>
        [HttpPut("projects/{projectId}/categories/{categoryId}/cost-estimate")]
        public async Task<IActionResult> UpdateCategoryCostEstimate(Guid projectId, Guid categoryId, [FromBody] UpdateCostEstimateRequest request)
        {
            var result = await _projectService.UpdateCategoryCostEstimateAsync(projectId, categoryId, request);
            return Result(result);
        }

        /// <summary>
        /// Get client collection listing for analytics
        /// </summary>
        [HttpGet]
        [Route("portfolio/client-collections")]
        public async Task<IActionResult> GetClientCollectionListing([FromQuery] GetClientCollectionsRequest request)
        {
            var userIdString = _workContext.GetCurrentUserId();
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());

            Guid? userId = isAdmin ? null : Guid.Parse(userIdString);

            var result = await _clientPaymentService.GetClientCollectionsAsync(request, isAdmin, userId);
            return Result(result);
        }

        /// <summary>
        /// Get vendor payment listing for analytics
        /// </summary>
        [HttpGet]
        [Route("portfolio/vendor-payments")]
        public async Task<IActionResult> GetVendorPaymentListing([FromQuery] GetPortfolioVendorPaymentsListingRequest request)
        {
            var userIdString = _workContext.GetCurrentUserId();
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());

            Guid? userId = isAdmin ? null : Guid.Parse(userIdString);

            var result = await _vendorPaymentService.GetPortfolioVendorPaymentListingAsync(request, isAdmin, userId);
            return Result(result);
        }

        /// <summary>
        /// Export client collection listing to Excel
        /// </summary>
        [HttpGet]
        [Route("portfolio/client-collections/export")]
        public async Task<IActionResult> ExportClientCollectionListing([FromQuery] GetClientCollectionsRequest request)
        {
            var userIdString = _workContext.GetCurrentUserId();
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());

            Guid? userId = isAdmin ? null : Guid.Parse(userIdString);

            var result = await _clientPaymentService.ExportClientCollectionsAsync(request, isAdmin, userId);

            if (result.Result == Commons.Result.Succeeded && result.Data != null)
            {
                return File(result.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"ClientCollections_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx");
            }

            return Result(result);
        }

        /// <summary>
        /// Export vendor payment listing to Excel
        /// </summary>
        [HttpGet]
        [Route("portfolio/vendor-payments/export")]
        public async Task<IActionResult> ExportVendorPaymentListing([FromQuery] GetPortfolioVendorPaymentsListingRequest request)
        {
            var userIdString = _workContext.GetCurrentUserId();
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());

            Guid? userId = isAdmin ? null : Guid.Parse(userIdString);

            var result = await _vendorPaymentService.ExportVendorPaymentsAsync(request, isAdmin, userId);

            if (result.Result == Commons.Result.Succeeded && result.Data != null)
            {
                return File(result.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"VendorPayments_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx");
            }

            return Result(result);
        }

        /// <summary>
        /// Export portfolio dashboard to Excel
        /// </summary>
        [HttpGet]
        [Route("portfolio/export")]
        public async Task<IActionResult> ExportPortfolioDashboard()
        {
            var userId = Guid.Parse(_workContext.GetCurrentUserId());
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());

            var result = await _paymentService.ExportPortfolioDashboardAsync(userId, isAdmin);

            if (result.Result == Commons.Result.Succeeded && result.Data != null)
            {
                return File(result.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"PortfolioDashboard_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx");
            }

            return Result(result);
        }

        /// <summary>
        /// Export project dashboard to Excel
        /// </summary>
        /// <param name="projectId">Project ID</param>
        [HttpGet("projects/{projectId}/export")]
        public async Task<IActionResult> ExportProjectDashboard(Guid projectId)
        {
            var userId = Guid.Parse(_workContext.GetCurrentUserId());
            var roles = _workContext.GetRoles();
            var isAdmin = roles.Contains(RoleSystemName.Admin.GetDisplayName());

            var result = await _paymentService.ExportProjectDashboardAsync(projectId, userId, isAdmin);

            if (result.Result == Commons.Result.Succeeded && result.Data != null)
            {
                return File(result.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"ProjectDashboard_{projectId}_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx");
            }

            return Result(result);
        }

        #endregion
    }
}
