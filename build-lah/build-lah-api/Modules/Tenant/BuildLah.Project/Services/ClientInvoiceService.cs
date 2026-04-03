using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BuildLah.Tenant.Services;

namespace BuildLah.Project.Services
{
    public class ClientInvoiceService : IClientInvoiceService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessage;
        private readonly IDocumentPrefixSettingsService _documentPrefixSettingsService;

        public ClientInvoiceService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessage,
            IDocumentPrefixSettingsService documentPrefixSettingsService)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessage = errorMessage;
            _documentPrefixSettingsService = documentPrefixSettingsService;
        }

        private async Task PopulateQuotationInfoAsync(ClientInvoiceResponse response, Guid quotationId)
        {
            var quotation = await _tenantUow.GetRepository<ProjectQuotation>()
                .Table(true)
                .FirstOrDefaultAsync(q => q.Id == quotationId);

            if (quotation != null)
            {
                response.QuotationId = quotation.Id;
                response.QuotationNumber = quotation.QuotationCode;
            }
        }

        public async Task<ServiceResponse<ClientInvoiceResponse>> GetClientInvoiceByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<ClientInvoiceResponse>();

            try
            {
                var invoice = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Project)
                    .Include(i => i.ProjectPaymentTermStage)
                    .FirstOrDefaultAsync(i => i.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<ClientInvoiceResponse>(invoice);
                response.ProjectName = invoice.Project?.Lead?.Property?.PropertyName;
                response.ProjectTitle = invoice.Project?.ProjectName;
                response.ClientName = invoice.Project?.ClientName;

                // Populate quotation information
                if (invoice.Project != null)
                {
                    await PopulateQuotationInfoAsync(response, invoice.Project.QuotationId);
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<ClientInvoiceListingResponse>>> GetClientInvoiceListingByProjectAsync(Guid projectId, GetClientInvoicesRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<ClientInvoiceListingResponse>>();

            try
            {
                var query = _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Project)
                        .ThenInclude(p => p.Lead)
                            .ThenInclude(l => l.Client)
                    .Include(i => i.ProjectPaymentTermStage)
                    .Include(i => i.Payments)
                    .Where(i => i.ProjectId == projectId);

                if (request.Status.HasValue)
                {
                    query = query.Where(i => i.Status == request.Status.Value);
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(i => i.CreatedAt >= request.FromDate.Value);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(i => i.CreatedAt <= request.ToDate.Value);
                }

                if (request.IsOverdue.HasValue && request.IsOverdue.Value)
                {
                    var today = DateTime.UtcNow.Date;
                    query = query.Where(i => i.DueDate.HasValue &&
                                            i.DueDate.Value.Date < today &&
                                            i.Status != InvoiceStatus.FullyPaid &&
                                            i.Status != InvoiceStatus.Voided);
                }

                var totalCount = await query.CountAsync();

                query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);

                var items = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                var responses = items.Select(invoice => new ClientInvoiceListingResponse
                {
                    Id = invoice.Id,
                    ProjectCode = invoice.Project.ProjectCode,
                    PropertyName = invoice.Project.ProjectName,
                    ClientName = invoice.Project.Lead.Client.Name,
                    Stages = invoice.ProjectPaymentTermStage?.StageNumber ?? 0,
                    AmountReceived = invoice.AmountReceived,
                    AmountInvoiced = invoice.AmountInvoiced,
                    DateReceived = invoice.IssuedDate,
                    Status = invoice.Status
                }).ToList();

                serviceResponse.Data = new PagedList<ClientInvoiceListingResponse>(responses, totalCount, request.Skip, request.Take);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ClientInvoiceResponse>> UpdateDraftInvoiceAsync(Guid id, UpdateClientInvoiceRequest request)
        {
            var serviceResponse = new ServiceResponse<ClientInvoiceResponse>();

            try
            {
                var invoice = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(false)
                    .Include(i => i.Project)
                    .Include(i => i.ProjectPaymentTermStage)
                    .FirstOrDefaultAsync(i => i.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (invoice.Status != InvoiceStatus.Draft)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_CANNOT_UPDATE_NON_DRAFT.ToString()));
                    return serviceResponse;
                }

                invoice.AmountInvoiced = request.AmountInvoiced;
                invoice.OutstandingAmount = request.AmountInvoiced - invoice.AmountReceived;
                invoice.DueDate = request.DueDate;
                invoice.Remarks = request.Remarks ?? string.Empty;
                invoice.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ClientInvoice>().UpdateAsync(invoice);

                var response = _mapper.Map<ClientInvoiceResponse>(invoice);
                response.ProjectName = invoice.Project?.Lead?.Property?.PropertyName;
                if (invoice.Project != null)
                {
                    await PopulateQuotationInfoAsync(response, invoice.Project.QuotationId);
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ClientInvoiceResponse>> IssueInvoiceAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<ClientInvoiceResponse>();

            try
            {
                var invoice = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(false)
                    .Include(i => i.Project)
                    .Include(i => i.ProjectPaymentTermStage)
                    .FirstOrDefaultAsync(i => i.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (invoice.Status != InvoiceStatus.Draft)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVOICE_ALREADY_ISSUED.ToString()));
                    return serviceResponse;
                }

                invoice.Status = InvoiceStatus.Issued;
                invoice.IssuedDate = DateTime.UtcNow;
                invoice.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ClientInvoice>().UpdateAsync(invoice);

                var response = _mapper.Map<ClientInvoiceResponse>(invoice);
                response.ProjectName = invoice.Project?.Lead?.Property?.PropertyName;
                if (invoice.Project != null)
                {
                    await PopulateQuotationInfoAsync(response, invoice.Project.QuotationId);
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ClientInvoiceResponse>> VoidInvoiceAsync(Guid id, VoidInvoiceRequest request)
        {
            var serviceResponse = new ServiceResponse<ClientInvoiceResponse>();

            try
            {
                var invoice = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(false)
                    .Include(i => i.Project)
                    .Include(i => i.ProjectPaymentTermStage)
                    .Include(i => i.Payments)
                    .FirstOrDefaultAsync(i => i.Id == id);

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVOICE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (invoice.Status == InvoiceStatus.FullyPaid)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_CANNOT_VOID_PAID_INVOICE.ToString()));
                    return serviceResponse;
                }

                if (invoice.Payments != null && invoice.Payments.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_INVOICE_HAS_PAYMENTS.ToString()));
                    return serviceResponse;
                }

                invoice.Status = InvoiceStatus.Voided;
                invoice.VoidReason = request.Reason;
                invoice.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<ClientInvoice>().UpdateAsync(invoice);

                var response = _mapper.Map<ClientInvoiceResponse>(invoice);
                response.ProjectName = invoice.Project?.Lead?.Property?.PropertyName;
                if (invoice.Project != null)
                {
                    await PopulateQuotationInfoAsync(response, invoice.Project.QuotationId);
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ClientInvoiceResponse>> CreateClientInvoiceAsync(Guid projectId, CreateClientInvoiceRequest request)
        {
            var serviceResponse = new ServiceResponse<ClientInvoiceResponse>();

            try
            {
                _tenantUow.BeginTransaction();

                // Validate project exists
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .Include(p => p.ProjectPaymentTerm)
                        .ThenInclude(pt => pt.Stages)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (project.ProjectPaymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_NO_PAYMENT_TERM.ToString()));
                    return serviceResponse;
                }

                // Look up project payment term stage by stage number (using snapshot, not live data)
                var stage = project.ProjectPaymentTerm.Stages
                    .FirstOrDefault(s => s.StageNumber == request.StageNumber);

                if (stage == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_STAGE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate payment stage has been reached (DueDate set in timeline)
                var paymentTimeline = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                    .Table(true)
                    .FirstOrDefaultAsync(pt => pt.ProjectPaymentTermStageId == stage.Id);

                if (paymentTimeline == null || !paymentTimeline.DueDate.HasValue)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_STAGE_NOT_REACHED.ToString()));
                    _tenantUow.RollbackTransaction();
                    return serviceResponse;
                }

                // Validate that earlier stages have cleared outstanding amounts
                var allStages = project.ProjectPaymentTerm.Stages
                    .OrderBy(s => s.StageNumber)
                    .ToList();

                var earlierStages = allStages.Where(s => s.StageNumber < stage.StageNumber).ToList();

                if (earlierStages.Any())
                {
                    foreach (var earlierStage in earlierStages)
                    {
                        var earlierInvoices = await _tenantUow.GetRepository<ClientInvoice>()
                            .Table(true)
                            .Where(i => i.ProjectId == projectId &&
                                       i.ProjectPaymentTermStageId == earlierStage.Id &&
                                       i.Status != InvoiceStatus.Voided)
                            .ToListAsync();

                        var totalOutstanding = earlierInvoices.Sum(i => i.OutstandingAmount);
                        if (totalOutstanding > 0)
                        {
                            serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_STAGE_HAS_OUTSTANDING_AMOUNT.ToString()));
                            _tenantUow.RollbackTransaction();
                            return serviceResponse;
                        }
                    }
                }

                // Generate invoice number (count existing invoices for this stage)
                var existingInvoicesForStage = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Where(i => i.ProjectId == projectId && i.ProjectPaymentTermStageId == stage.Id)
                    .CountAsync();

                var invoiceNumber = await GenerateInvoiceNumberForStageAsync(projectId, stage.StageNumber, existingInvoicesForStage + 1);

                // Create the invoice
                var invoice = new ClientInvoice
                {
                    ProjectId = projectId,
                    ProjectPaymentTermStageId = stage.Id,
                    InvoiceNumber = invoiceNumber,
                    Status = InvoiceStatus.Draft,
                    DueDate = request.DueDate,
                    AmountInvoiced = request.AmountInvoiced,
                    AmountReceived = 0,
                    OutstandingAmount = request.AmountInvoiced,
                    Remarks = request.Remarks,
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<ClientInvoice>().InsertAsync(invoice);

                _tenantUow.CommitTransaction();

                // Fetch the created invoice with related data
                var createdInvoice = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Project)
                    .Include(i => i.ProjectPaymentTermStage)
                    .FirstOrDefaultAsync(i => i.Id == invoice.Id);

                var response = _mapper.Map<ClientInvoiceResponse>(createdInvoice);
                response.ProjectName = createdInvoice.Project?.Lead?.Property?.PropertyName;
                if (createdInvoice.Project != null)
                {
                    await PopulateQuotationInfoAsync(response, createdInvoice.Project.QuotationId);
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<NextInvoiceStageResponse>> GetNextInvoiceStageAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<NextInvoiceStageResponse>();

            try
            {
                // Validate project exists and load payment term snapshot
                var project = await _tenantUow.GetRepository<Domains.Project>()
                    .Table(true)
                    .Include(p => p.ProjectPaymentTerm)
                        .ThenInclude(pt => pt.Stages)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (project.ProjectPaymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_NO_PAYMENT_TERM.ToString()));
                    return serviceResponse;
                }

                // Get all stages from the project payment term snapshot
                var allStages = project.ProjectPaymentTerm.Stages
                    .OrderBy(s => s.StageNumber)
                    .ToList();

                if (!allStages.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_NO_PAYMENT_TERM.ToString()));
                    return serviceResponse;
                }

                // Get all issued invoices for this project (excluding Draft and Void)
                var allInvoices = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Payments)
                    .Where(i => i.ProjectId == projectId &&
                               i.Status != InvoiceStatus.Voided &&
                               i.Status != InvoiceStatus.Draft)
                    .ToListAsync();

                // Find the next available stage
                ProjectPaymentTermStage nextStage = null;
                foreach (var stage in allStages)
                {
                    // Get issued invoices for this stage
                    var stageInvoices = allInvoices.Where(i => i.ProjectPaymentTermStageId == stage.Id).ToList();

                    // Calculate total stage amount
                    var totalStageAmount = Math.Round(project.Amount * stage.Percentage / 100, 2);

                    // Calculate total paid for this stage
                    var totalPaidAmount = stageInvoices.Sum(i => i.AmountReceived);

                    // If this stage is not fully paid, it's the next available stage
                    if (totalPaidAmount < totalStageAmount)
                    {
                        nextStage = stage;
                        break;
                    }
                }

                // If no next stage found, all stages are fully paid
                if (nextStage == null)
                {
                    var response = new NextInvoiceStageResponse
                    {
                        HasNextStage = false,
                        StageNumber = null,
                        Milestone = null,
                        StagePercentage = 0,
                        TotalStageAmount = 0,
                        TotalInvoicedAmount = 0,
                        TotalPaidAmount = 0,
                        OutstandingAmount = 0,
                        SuggestedInvoiceAmount = 0,
                        IsFirstInvoiceForStage = false,
                        ExistingInvoiceCount = 0
                    };

                    serviceResponse.Data = response;
                    return serviceResponse;
                }

                // Calculate details for the next stage (only issued invoices)
                var nextStageInvoices = allInvoices.Where(i => i.ProjectPaymentTermStageId == nextStage.Id).ToList();
                var totalStageAmountForNext = Math.Round(project.Amount * nextStage.Percentage / 100, 2);
                var totalInvoicedAmountForNext = nextStageInvoices.Sum(i => i.AmountInvoiced);
                var totalPaidAmountForNext = nextStageInvoices.Sum(i => i.AmountReceived);
                var outstandingAmountForNext = totalInvoicedAmountForNext - totalPaidAmountForNext;
                var suggestedInvoiceAmount = totalStageAmountForNext - totalPaidAmountForNext;

                var nextStageResponse = new NextInvoiceStageResponse
                {
                    HasNextStage = true,
                    StageNumber = nextStage.StageNumber,
                    Milestone = nextStage.Milestone,
                    StagePercentage = nextStage.Percentage,
                    TotalStageAmount = totalStageAmountForNext,
                    TotalInvoicedAmount = totalInvoicedAmountForNext,
                    TotalPaidAmount = totalPaidAmountForNext,
                    OutstandingAmount = outstandingAmountForNext,
                    SuggestedInvoiceAmount = suggestedInvoiceAmount,
                    IsFirstInvoiceForStage = !nextStageInvoices.Any(),
                    ExistingInvoiceCount = nextStageInvoices.Count
                };

                serviceResponse.Data = nextStageResponse;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ClientInvoiceResponse>> GetCurrentActiveInvoiceAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<ClientInvoiceResponse>();

            try
            {
                // Get the current active invoice (Issued or PartiallyPaid status)
                // There should only be one active invoice at a time for clients to make payments against
                var invoice = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Project)
                    .Include(i => i.ProjectPaymentTermStage)
                    .Where(i => i.ProjectId == projectId &&
                               (i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.PartiallyPaid))
                    .OrderByDescending(i => i.IssuedDate)
                    .FirstOrDefaultAsync();

                if (invoice == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_NO_ACTIVE_INVOICE.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<ClientInvoiceResponse>(invoice);
                response.ProjectName = invoice.Project?.Lead?.Property?.PropertyName;

                // Populate quotation information
                if (invoice.Project != null)
                {
                    await PopulateQuotationInfoAsync(response, invoice.Project.QuotationId);
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private async Task<string> GenerateInvoiceNumberAsync(Guid projectId, int stageNumber)
        {
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            var projectCode = project?.ProjectCode ?? projectId.ToString().Substring(0, 8);
            return $"INV-{projectCode}-{stageNumber:000}";
        }

        private async Task<string> GenerateInvoiceNumberForStageAsync(Guid projectId, int stageNumber, int invoiceCount)
        {
            var project = await _tenantUow.GetRepository<Domains.Project>()
                .Table(true)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            var projectCode = project?.ProjectCode ?? projectId.ToString().Substring(0, 8);

            // If multiple invoices for same stage, append suffix (e.g., INV-P001-001-A, INV-P001-001-B)
            var invoicePrefix = await _documentPrefixSettingsService.GetPrefixAsync(DocumentEntityType.ClientInvoice);

            if (invoiceCount > 1)
            {
                var suffix = (char)('A' + invoiceCount - 2); // A, B, C, etc.
                return $"{invoicePrefix}-{projectCode}-{stageNumber:000}-{suffix}";
            }

            return $"{invoicePrefix}-{projectCode}-{stageNumber:000}";
        }
    }
}
