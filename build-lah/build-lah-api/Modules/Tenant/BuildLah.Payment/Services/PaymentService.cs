using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using BuildLah.Project.Services;
using BuildLah.Tenant.Models;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;
        private readonly IProjectService _projectService;

        public PaymentService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessages,
            IProjectService projectService
            )
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
            _projectService = projectService;
        }

        public async Task<ServiceResponse<PagedList<PaymentTermListingResponse>>> GetPaymentTermListing(GetPaymentTermsRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<PaymentTermListingResponse>>();

            var query = _tenantUow.GetRepository<PaymentTerm>().Table(true);

            // Apply search filter if provided
            if (!string.IsNullOrWhiteSpace(request.Keywords))
            {
                query = query.Where(pt => pt.Name.Contains(request.Keywords));
            }

            // Get total count before pagination
            var totalCount = await query.CountAsync();

            // Apply sorting
            if (!string.IsNullOrEmpty(request.OrderBy))
            {
                query = request.IsOrderByDesc
                    ? query.OrderByDescending(x => EF.Property<object>(x, request.OrderBy))
                    : query.OrderBy(x => EF.Property<object>(x, request.OrderBy));
            }
            else
            {
                query = query.OrderByDescending(x => x.CreatedAt);
            }

            // Apply pagination
            var paymentTerms = await query
                .Skip(request.Skip)
                .Take(request.Take)
                .ToListAsync();

            var mappedData = _mapper.Map<List<PaymentTermListingResponse>>(paymentTerms);

            serviceResponse.Data = new PagedList<PaymentTermListingResponse>(mappedData, totalCount, request.Skip, request.Take);
            return serviceResponse;
        }

        public async Task<ServiceResponse<StatementOfAccountResponse>> GetStatementOfAccountAsync(Guid projectId)
        {
            var serviceResponse = new ServiceResponse<StatementOfAccountResponse>();

            try
            {
                // Get project with related entities for PDF generation
                var project = await _tenantUow.GetRepository<Project.Domains.Project>()
                    .Table(true)
                    .Include(p => p.Lead)
                        .ThenInclude(l => l.Client)
                    .Include(p => p.Lead)
                        .ThenInclude(l => l.Property)
                    .Include(p => p.ProjectHandlers)
                        .ThenInclude(ph => ph.User)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get project payment term snapshot with stages
                var projectPaymentTerm = await _tenantUow.GetRepository<ProjectPaymentTerm>()
                    .Table(true)
                    .Include(ppt => ppt.Stages)
                    .FirstOrDefaultAsync(ppt => ppt.ProjectId == projectId);

                if (projectPaymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Get approved variance orders
                var approvedVOs = await _tenantUow.GetRepository<ProjectVariance>()
                    .Table(true)
                    .Where(v => v.ProjectId == projectId && v.Status == Project.Models.VarianceStatus.Approved)
                    .OrderBy(v => v.VarianceNumber)
                    .ToListAsync();

                // Calculate contract values
                decimal signedContractValue = project.Amount; // Original contract before VOs
                decimal totalVOAmount = approvedVOs.Sum(v => v.TotalAmount);
                decimal totalContractValue = signedContractValue + totalVOAmount;

                // Get all invoices for this project
                var invoices = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Payments)
                    .Include(i => i.ProjectPaymentTermStage)
                    .Where(i => i.ProjectId == projectId)
                    .OrderBy(i => i.ProjectPaymentTermStage.StageNumber)
                    .ToListAsync();

                // Get company profile for PDF generation
                var companyProfile = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.CompanyProfile>()
                    .Table(true)
                    .FirstOrDefaultAsync();

                // Build SOA response
                var soa = new StatementOfAccountResponse
                {
                    ProjectId = project.Id,
                    ProjectCode = project.ProjectCode,
                    ProjectName = project.Lead?.Property?.PropertyName,
                    SignedContractValue = signedContractValue,
                    TotalContractValue = totalContractValue,
                    GeneratedAt = DateTime.UtcNow,

                    // PDF generation fields
                    DocumentNumber = $"SOA-{project.ProjectCode}", // Generate SOA document number
                    ClientName = project.Lead?.Client?.Name,
                    ClientContact = project.Lead?.Client != null
                        ? $"{project.Lead.Client.CountryCode} {project.Lead.Client.PhoneNumber}"
                        : null,
                    ClientAddress = project.Lead?.Property != null
                        ? $"{project.Lead.Property.Address}, {project.Lead.Property.PostCode} {project.Lead.Property.City}, {project.Lead.Property.State}, {project.Lead.Property.Country}"
                        : null,
                    ConsultantName = project.ProjectHandlers != null && project.ProjectHandlers.Any()
                        ? string.Join(", ", project.ProjectHandlers.Select(ph => ph.User?.FullName).Where(name => !string.IsNullOrEmpty(name)))
                        : null,
                    QuotationNumber = project.QuotationId != Guid.Empty ? project.QuotationId.ToString() : null,

                    // Company information from CompanyProfile
                    CompanyName = companyProfile?.CompanyName,
                    CompanyRegistrationNumber = companyProfile?.CompanyRegistrationNumber,
                    CompanyAddress = companyProfile?.CompanyAddress,
                    CompanyContact = companyProfile?.ContactNumber
                };

                // Add variation orders
                foreach (var vo in approvedVOs)
                {
                    soa.VariationOrders.Add(new SOAVariationOrder
                    {
                        Id = vo.Id,
                        Code = vo.VarianceCode,
                        Description = vo.Description,
                        Amount = vo.TotalAmount,
                        ApprovedDate = vo.ApprovedDate ?? DateTime.UtcNow
                    });
                }

                // Build payment stages
                decimal totalPaymentDue = 0;

                foreach (var stage in projectPaymentTerm.Stages.OrderBy(s => s.StageNumber))
                {
                    // Calculate stage amount based on current contract value
                    decimal stageAmount = Math.Round(totalContractValue * stage.Percentage / 100, 2);

                    // Check if this stage has DueDate set in timeline
                    var paymentTimeline = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                        .Table(true)
                        .FirstOrDefaultAsync(pt => pt.ProjectPaymentTermStageId == stage.Id);

                    bool hasDueDate = paymentTimeline != null && paymentTimeline.DueDate.HasValue;

                    // Find invoice for this stage
                    var invoice = invoices.FirstOrDefault(i => i.ProjectPaymentTermStageId == stage.Id);

                    var stageItem = new SOAPaymentStage
                    {
                        StageNumber = stage.StageNumber,
                        StageName = stage.Milestone,
                        Percentage = stage.Percentage,
                        Amount = stageAmount,
                        Status = stage.Status
                    };

                    if (invoice != null)
                    {
                        // Has invoice
                        stageItem.InvoiceId = invoice.Id;
                        stageItem.InvoiceNumber = invoice.InvoiceNumber;
                        stageItem.DueDate = invoice.DueDate ?? paymentTimeline?.DueDate;
                        stageItem.AmountPaid = invoice.AmountReceived;
                        stageItem.Outstanding = invoice.OutstandingAmount;

                        // Set PaidDate for Paid status
                        if (stage.Status == PaymentStageStatus.Paid)
                        {
                            var latestPayment = invoice.Payments?.OrderByDescending(p => p.PaymentDate).FirstOrDefault();
                            if (latestPayment != null)
                            {
                                stageItem.PaidDate = latestPayment.PaymentDate;
                            }
                        }
                    }
                    else
                    {
                        // No invoice yet
                        stageItem.AmountPaid = 0;
                        stageItem.Outstanding = stageAmount;
                        stageItem.DueDate = paymentTimeline?.DueDate;
                    }

                    // Add to totalPaymentDue if stage has DueDate set and has outstanding amount
                    if (hasDueDate && stageItem.Outstanding > 0)
                    {
                        totalPaymentDue += stageItem.Outstanding;
                    }

                    soa.PaymentStages.Add(stageItem);
                }

                soa.PaymentDue = totalPaymentDue;

                serviceResponse.Data = soa;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PortfolioDashboardResponse>> GetPortfolioDashboardAsync(Guid userId, bool isAdmin)
        {
            var serviceResponse = new ServiceResponse<PortfolioDashboardResponse>();

            try
            {
                // Get projects filtered by assignment
                var projectsQuery = _tenantUow.GetRepository<Project.Domains.Project>()
                    .Table(true)
                    .AsQueryable();

                // Non-admin users only see assigned projects
                if (!isAdmin)
                {
                    projectsQuery = projectsQuery.Where(p => p.ProjectHandlers.Any(ph => ph.UserId == userId));
                }

                var projects = await projectsQuery.ToListAsync();

                var response = new PortfolioDashboardResponse();

                foreach (var project in projects)
                {
                    // Get client invoices for this project
                    var invoices = await _tenantUow.GetRepository<ClientInvoice>()
                        .Table(true)
                        .Where(i => i.ProjectId == project.Id &&
                               i.Status != InvoiceStatus.Draft &&
                               i.Status != InvoiceStatus.Voided)
                        .ToListAsync();

                    // Calculate payment received
                    decimal paymentReceived = invoices.Sum(i => i.AmountReceived);

                    // Get approved variance orders
                    var approvedVOs = await _tenantUow.GetRepository<ProjectVariance>()
                        .Table(true)
                        .Where(v => v.ProjectId == project.Id && v.Status == VarianceStatus.Approved)
                        .ToListAsync();

                    decimal totalContractValue = project.Amount + approvedVOs.Sum(v => v.TotalAmount);

                    // Get project payment term snapshot and stages for stage-based calculation
                    var projectPaymentTerm = await _tenantUow.GetRepository<ProjectPaymentTerm>()
                        .Table(true)
                        .Include(ppt => ppt.Stages)
                        .FirstOrDefaultAsync(ppt => ppt.ProjectId == project.Id);

                    decimal nextPayment = 0;
                    decimal paymentNotDue = 0;

                    if (projectPaymentTerm != null && projectPaymentTerm.Stages.Any())
                    {
                        foreach (var stage in projectPaymentTerm.Stages.OrderBy(s => s.StageNumber))
                        {
                            decimal stageAmount = Math.Round(totalContractValue * stage.Percentage / 100, 2);

                            // Get invoices for this stage
                            var stageInvoices = invoices
                                .Where(i => i.ProjectPaymentTermStageId == stage.Id)
                                .ToList();

                            decimal stagePaymentReceived = stageInvoices.Sum(i => i.AmountReceived);
                            decimal stageOutstanding = stageAmount - stagePaymentReceived;

                            // Check if this stage has DueDate set in ProjectPaymentTimeline
                            var paymentTimeline = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                                .Table(true)
                                .FirstOrDefaultAsync(pt => pt.ProjectPaymentTermStageId == stage.Id);

                            bool hasDueDate = paymentTimeline != null && paymentTimeline.DueDate.HasValue;

                            if (hasDueDate)
                            {
                                // DueDate is set → Outstanding amount is "Payment Due"
                                nextPayment += stageOutstanding;
                            }
                            else
                            {
                                // DueDate is null → Full stage amount is "Payment Not Due"
                                paymentNotDue += stageAmount;
                            }
                        }
                    }

                    // Calculate percentages for this project
                    decimal paymentReceivedPct = totalContractValue > 0 ? (paymentReceived / totalContractValue * 100) : 0;
                    decimal nextPaymentPct = totalContractValue > 0 ? (nextPayment / totalContractValue * 100) : 0;
                    decimal paymentNotDuePct = totalContractValue > 0 ? (paymentNotDue / totalContractValue * 100) : 0;

                    response.Projects.Add(new PortfolioProjectSummary
                    {
                        ProjectId = project.Id,
                        ProjectCode = project.ProjectCode,
                        ProjectName = project.Lead?.Property?.PropertyName,
                        TotalContractValue = totalContractValue,
                        PaymentReceived = paymentReceived,
                        NextPayment = nextPayment,
                        PaymentNotDue = paymentNotDue,
                        PaymentReceivedPercentage = paymentReceivedPct,
                        NextPaymentPercentage = nextPaymentPct,
                        PaymentNotDuePercentage = paymentNotDuePct,
                        OutstandingAmount = nextPayment + paymentNotDue
                    });
                }

                // Calculate portfolio totals
                response.TotalContractValue = response.Projects.Sum(p => p.TotalContractValue);
                response.ActiveProjectsCount = response.Projects.Count;
                response.TotalPaymentReceived = response.Projects.Sum(p => p.PaymentReceived);
                response.TotalNextPayment = response.Projects.Sum(p => p.NextPayment);
                response.TotalPaymentNotDue = response.Projects.Sum(p => p.PaymentNotDue);

                // Calculate portfolio percentages
                if (response.TotalContractValue > 0)
                {
                    response.PaymentReceivedPercentage = response.TotalPaymentReceived / response.TotalContractValue * 100;
                    response.NextPaymentPercentage = response.TotalNextPayment / response.TotalContractValue * 100;
                    response.PaymentNotDuePercentage = response.TotalPaymentNotDue / response.TotalContractValue * 100;
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<ProjectDashboardResponse>> GetProjectDashboardAsync(Guid projectId, Guid userId, bool isAdmin)
        {
            var serviceResponse = new ServiceResponse<ProjectDashboardResponse>();

            try
            {
                // Get project
                var project = await _tenantUow.GetRepository<Project.Domains.Project>()
                    .Table(true)
                    .Include(e => e.Lead)
                    .Include(e => e.Quotation)
                    .Include(e => e.ProjectHandlers)
                        .ThenInclude(ph => ph.User)
                    .FirstOrDefaultAsync(p => p.Id == projectId);

                if (project == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PROJECT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check access (admin or assigned user)

                if (!isAdmin && !project.ProjectHandlers.Any(ph => ph.UserId == userId))
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_UNAUTHORIZED_ACTION.ToString()));
                    return serviceResponse;
                }

                var response = new ProjectDashboardResponse
                {
                    ProjectId = project.Id,
                    ProjectCode = project.ProjectCode,
                    ProjectName = project.ProjectName,
                    ClientName = project.ClientName,
                    QuotationNumber = project.Quotation.QuotationNumber.ToString(),
                    PersonInCharge = project?.ProjectHandlers?.FirstOrDefault()?.User?.FullName ?? null,
                    WonDealDate = project.CreatedAt
                };

                // Get variance orders
                var varianceOrders = await _tenantUow.GetRepository<ProjectVariance>()
                    .Table(true)
                    .Where(v => v.ProjectId == projectId)
                    .ToListAsync();

                var approvedVOs = varianceOrders.Where(v => v.Status == VarianceStatus.Approved).ToList();

                response.ProjectValue = new ProjectValueInfo
                {
                    SignedContractValue = project.Amount,
                    TotalContractValue = project.Amount + approvedVOs.Sum(v => v.TotalAmount),
                    VarianceOrders = approvedVOs.Select(v => new VarianceOrderSummary
                    {
                        VarianceOrderId = v.Id,
                        VarianceCode = v.VarianceCode.ToString(),
                        Status = v.Status,
                        Amount = v.TotalAmount
                    }).ToList()
                };

                // Get project payment term snapshot and stages
                var projectPaymentTerm = await _tenantUow.GetRepository<ProjectPaymentTerm>()
                    .Table(true)
                    .Include(ppt => ppt.Stages)
                    .FirstOrDefaultAsync(ppt => ppt.ProjectId == projectId);

                // Update all payment stage statuses to ensure they reflect current state
                if (projectPaymentTerm != null && projectPaymentTerm.Stages.Any())
                {
                    foreach (var stage in projectPaymentTerm.Stages)
                    {
                        await _projectService.UpdatePaymentStageStatusAsync(stage.Id);
                    }
                }

                // Get client invoices
                var invoices = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Include(i => i.Payments)
                    .Include(i => i.ProjectPaymentTermStage)
                    .Where(i => i.ProjectId == projectId)
                    .ToListAsync();

                // Project Collection
                decimal totalContractValue = response.ProjectValue.TotalContractValue;

                var paymentStages = new List<PaymentStageProgress>();

                if (projectPaymentTerm != null && projectPaymentTerm.Stages.Any())
                {
                    foreach (var stage in projectPaymentTerm.Stages.OrderBy(s => s.StageNumber))
                    {
                        // Get all invoices for this stage (exclude Draft and Voided)
                        var stageInvoices = invoices
                            .Where(i => i.ProjectPaymentTermStageId == stage.Id &&
                                       i.Status != InvoiceStatus.Draft &&
                                       i.Status != InvoiceStatus.Voided)
                            .ToList();
                        decimal stageAmount = Math.Round(totalContractValue * stage.Percentage / 100, 2);

                        // Aggregate invoice data from all invoices for this stage
                        decimal totalInvoiceAmount = stageInvoices.Sum(i => i.AmountInvoiced);
                        decimal totalPaymentReceived = stageInvoices.Sum(i => i.AmountReceived);
                        decimal totalOutstanding = stageAmount - totalPaymentReceived;

                        // Build invoice list for this stage
                        var invoiceList = stageInvoices.Select(inv => new StageInvoiceInfo
                        {
                            InvoiceId = inv.Id,
                            InvoiceNumber = inv.InvoiceNumber,
                            Status = inv.Status,
                            AmountInvoiced = inv.AmountInvoiced,
                            AmountReceived = inv.AmountReceived,
                            OutstandingAmount = inv.OutstandingAmount
                        }).ToList();

                        // Check if this stage has DueDate set in ProjectPaymentTimeline
                        var paymentTimeline = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                            .Table(true)
                            .FirstOrDefaultAsync(pt => pt.ProjectPaymentTermStageId == stage.Id);

                        bool hasDueDate = paymentTimeline != null && paymentTimeline.DueDate.HasValue;

                        var stageProgress = new PaymentStageProgress
                        {
                            PaymentTermStageId = stage.Id,
                            StageNumber = stage.StageNumber,
                            Milestone = stage.Milestone,
                            Percentage = stage.Percentage,
                            Amount = stageAmount,
                            Invoices = invoiceList,
                            InvoiceAmount = totalInvoiceAmount,

                            // Payment categorization based on DueDate in timeline
                            PaymentReceived = totalPaymentReceived,
                            PaymentDue = hasDueDate ? totalOutstanding : 0,
                            PaymentNotDue = !hasDueDate ? stageAmount : 0
                        };

                        // Read status from ProjectPaymentTermStage (single source of truth)
                        stageProgress.Status = stage.Status;

                        paymentStages.Add(stageProgress);
                    }
                }

                // Calculate aggregate PaymentDue: sum of outstanding amounts from unpaid invoices (exclude Draft and Voided)
                decimal paymentDue = invoices
                    .Where(i => i.Status != InvoiceStatus.FullyPaid &&
                               i.Status != InvoiceStatus.Draft &&
                               i.Status != InvoiceStatus.Voided)
                    .Sum(i => i.OutstandingAmount);

                response.ProjectCollection = new ProjectCollectionInfo
                {
                    TotalContractValue = totalContractValue,
                    PaymentDue = paymentDue,
                    PaymentStages = paymentStages
                };

                // Get client payments and vendor payments
                var clientPayments = await _tenantUow.GetRepository<ClientPayment>()
                    .Table(true)
                    .Where(cp => invoices.Select(i => i.Id).Contains(cp.ClientInvoiceId))
                    .SumAsync(cp => cp.AmountReceived);

                var vendorPayments = await _tenantUow.GetRepository<VendorPayment>()
                    .Table(true)
                    .Join(_tenantUow.GetRepository<VendorInvoice>().Table(true),
                          vp => vp.VendorInvoiceId,
                          vi => vi.Id,
                          (vp, vi) => new { Payment = vp, Invoice = vi })
                    .Where(x => x.Invoice.ProjectId == projectId)
                    .SumAsync(x => x.Payment.AmountPaid);

                // Project Cashflow
                decimal cashflowAmount = clientPayments - vendorPayments;
                decimal cashflowPercentage = totalContractValue > 0 ? (cashflowAmount / totalContractValue * 100) : 0;

                response.ProjectCashflow = new ProjectCashflowInfo
                {
                    CashflowAmount = cashflowAmount,
                    CashflowPercentage = cashflowPercentage,
                    TotalPaidToContractors = vendorPayments,
                    TotalReceivedFromClient = clientPayments
                };

                // Profit Margin
                // Use Total Contract Value (quotation + approved VOs) instead of invoiced amounts
                decimal projectValue = totalContractValue;
                decimal projectCosting = await _tenantUow.GetRepository<VendorInvoice>()
                    .Table(true)
                    .Where(vi => vi.ProjectId == projectId && vi.Status != InvoiceStatus.Voided)
                    .SumAsync(vi => vi.TotalAmount);
                decimal projectProfitMargin = projectValue - projectCosting;
                decimal projectProfitMarginPercentage = projectValue > 0 ? (projectProfitMargin / projectValue * 100) : 0;

                response.ProfitMargin = new ProjectProfitMarginInfo
                {
                    ProjectValue = projectValue,
                    ProjectCosting = projectCosting,
                    ProjectProfitMargin = projectProfitMargin,
                    ProjectProfitMarginPercentage = projectProfitMarginPercentage
                };

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportPortfolioDashboardAsync(Guid userId, bool isAdmin)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                // Get all projects based on user role
                var projectsQuery = _tenantUow.GetRepository<BuildLah.Project.Domains.Project>()
                    .Table(true)
                    .Include(p => p.Lead)
                        .ThenInclude(l => l.Client)
                    .AsQueryable();

                // Filter by assigned user if not admin
                if (!isAdmin)
                {
                    projectsQuery = projectsQuery.Where(p => p.ProjectHandlers.Any(ph => ph.UserId == userId));
                }

                var projects = await projectsQuery.ToListAsync();
                var projectIds = projects.Select(p => p.Id).ToList();

                // Get all client invoices for these projects
                var clientInvoices = await _tenantUow.GetRepository<ClientInvoice>()
                    .Table(true)
                    .Where(ci => projectIds.Contains(ci.ProjectId))
                    .ToListAsync();

                // Build portfolio project summaries
                var projectSummaries = new List<PortfolioProjectSummary>();

                foreach (var project in projects)
                {
                    var invoices = clientInvoices.Where(ci => ci.ProjectId == project.Id).ToList();

                    decimal paymentReceived = invoices.Where(i => i.Status == InvoiceStatus.FullyPaid).Sum(i => i.AmountInvoiced);
                    decimal nextPayment = invoices.Where(i => i.Status == InvoiceStatus.Issued && i.DueDate.HasValue && i.DueDate.Value.Date < DateTime.UtcNow.Date).Sum(i => i.OutstandingAmount);
                    decimal paymentNotDue = invoices.Count == 0 ? project.Amount : invoices.Where(i => (i.Status == InvoiceStatus.Draft || (i.Status == InvoiceStatus.Issued && (!i.DueDate.HasValue || i.DueDate.Value.Date >= DateTime.UtcNow.Date)))).Sum(i => i.OutstandingAmount);

                    projectSummaries.Add(new PortfolioProjectSummary
                    {
                        ProjectId = project.Id,
                        ProjectCode = project.ProjectCode,
                        ProjectName = project.Lead?.Property?.PropertyName,
                        PaymentReceived = paymentReceived,
                        NextPayment = nextPayment,
                        PaymentNotDue = paymentNotDue,
                        TotalContractValue = project.Amount,
                        OutstandingAmount = nextPayment + paymentNotDue
                    });
                }

                // Create Excel
                var excelData = ConstructPortfolioDashboardExcel(projectSummaries);

                serviceResponse.Data = excelData;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportProjectDashboardAsync(Guid projectId, Guid userId, bool isAdmin)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                // Reuse the existing GetProjectDashboardAsync logic
                var dashboardResult = await GetProjectDashboardAsync(projectId, userId, isAdmin);

                if (dashboardResult.Result != Result.Succeeded || dashboardResult.Data == null)
                {
                    serviceResponse.AddError(dashboardResult.Error);
                    return serviceResponse;
                }

                var dashboard = dashboardResult.Data;

                // Create Excel
                var excelData = ConstructProjectDashboardExcel(dashboard);

                serviceResponse.Data = excelData;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        private byte[] ConstructPortfolioDashboardExcel(List<PortfolioProjectSummary> projects)
        {
            using (var workbook = new XLWorkbook())
            {
                var ws = workbook.Worksheets.Add("Portfolio Dashboard");

                // Summary Section
                ws.Cell(1, 1).Value = "Portfolio Summary";
                ws.Cell(1, 1).Style.Font.Bold = true;
                ws.Cell(1, 1).Style.Font.FontSize = 14;

                ws.Cell(2, 1).Value = "Total Contract Value (MYR)";
                ws.Cell(2, 2).Value = projects.Sum(p => p.TotalContractValue);

                ws.Cell(3, 1).Value = "Total Payment Received (MYR)";
                ws.Cell(3, 2).Value = projects.Sum(p => p.PaymentReceived);

                ws.Cell(4, 1).Value = "Total Next Payment (MYR)";
                ws.Cell(4, 2).Value = projects.Sum(p => p.NextPayment);

                ws.Cell(5, 1).Value = "Total Payment Not Due (MYR)";
                ws.Cell(5, 2).Value = projects.Sum(p => p.PaymentNotDue);

                // Project Details
                ws.Cell(7, 1).Value = "Project Details";
                ws.Cell(7, 1).Style.Font.Bold = true;
                ws.Cell(7, 1).Style.Font.FontSize = 14;

                var dataTable = new DataTable();
                dataTable.Columns.Add("Project Code", typeof(string));
                dataTable.Columns.Add("Project Name", typeof(string));
                dataTable.Columns.Add("Total Contract Value", typeof(decimal));
                dataTable.Columns.Add("Payment Received", typeof(decimal));
                dataTable.Columns.Add("Next Payment", typeof(decimal));
                dataTable.Columns.Add("Payment Not Due", typeof(decimal));
                dataTable.Columns.Add("Outstanding Amount", typeof(decimal));

                foreach (var project in projects)
                {
                    dataTable.Rows.Add(
                        project.ProjectCode,
                        project.ProjectName,
                        project.TotalContractValue,
                        project.PaymentReceived,
                        project.NextPayment,
                        project.PaymentNotDue,
                        project.OutstandingAmount
                    );
                }

                ws.Cell(8, 1).InsertTable(dataTable);
                ws.Columns().AdjustToContents();

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    return stream.ToArray();
                }
            }
        }

        private byte[] ConstructProjectDashboardExcel(ProjectDashboardResponse dashboard)
        {
            using (var workbook = new XLWorkbook())
            {
                var ws = workbook.Worksheets.Add("Project Dashboard");

                // Project Header
                ws.Cell(1, 1).Value = "Project Dashboard";
                ws.Cell(1, 1).Style.Font.Bold = true;
                ws.Cell(1, 1).Style.Font.FontSize = 16;

                ws.Cell(2, 1).Value = "Project Code";
                ws.Cell(2, 2).Value = dashboard.ProjectCode;
                ws.Cell(3, 1).Value = "Project Name";
                ws.Cell(3, 2).Value = dashboard.ProjectName;
                ws.Cell(4, 1).Value = "Client Name";
                ws.Cell(4, 2).Value = dashboard.ClientName;
                ws.Cell(5, 1).Value = "Quotation Number";
                ws.Cell(5, 2).Value = dashboard.QuotationNumber;
                ws.Cell(6, 1).Value = "Person In Charge";
                ws.Cell(6, 2).Value = dashboard.PersonInCharge;

                // Project Value Section
                ws.Cell(8, 1).Value = "Project Value";
                ws.Cell(8, 1).Style.Font.Bold = true;
                ws.Cell(8, 1).Style.Font.FontSize = 14;

                ws.Cell(9, 1).Value = "Signed Contract Value (MYR)";
                ws.Cell(9, 2).Value = dashboard.ProjectValue.SignedContractValue;

                int row = 10;
                if (dashboard.ProjectValue.VarianceOrders.Any())
                {
                    ws.Cell(row, 1).Value = "Variance Orders";
                    row++;
                    foreach (var vo in dashboard.ProjectValue.VarianceOrders)
                    {
                        ws.Cell(row, 1).Value = vo.VarianceCode;
                        ws.Cell(row, 2).Value = vo.Amount;
                        ws.Cell(row, 3).Value = vo.Status.ToString();
                        row++;
                    }
                }

                ws.Cell(row, 1).Value = "Total Contract Value (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProjectValue.TotalContractValue;
                row += 2;

                // Project Collection Section
                ws.Cell(row, 1).Value = "Project Collection";
                ws.Cell(row, 1).Style.Font.Bold = true;
                ws.Cell(row, 1).Style.Font.FontSize = 14;
                row++;

                ws.Cell(row, 1).Value = "Total Contract Value (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProjectCollection.TotalContractValue;
                row++;

                ws.Cell(row, 1).Value = "Payment Due (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProjectCollection.PaymentDue;
                row += 2;

                // Payment Stages
                if (dashboard.ProjectCollection.PaymentStages.Any())
                {
                    var stagesTable = new DataTable();
                    stagesTable.Columns.Add("Stage", typeof(string));
                    stagesTable.Columns.Add("Milestone", typeof(string));
                    stagesTable.Columns.Add("Percentage", typeof(decimal));
                    stagesTable.Columns.Add("Amount", typeof(decimal));
                    stagesTable.Columns.Add("Invoice Number", typeof(string));
                    stagesTable.Columns.Add("Paid Amount", typeof(decimal));
                    stagesTable.Columns.Add("Outstanding Amount", typeof(decimal));
                    stagesTable.Columns.Add("Status", typeof(string));

                    foreach (var stage in dashboard.ProjectCollection.PaymentStages)
                    {
                        stagesTable.Rows.Add(
                            $"Stage {stage.StageNumber}",
                            stage.Milestone,
                            stage.Percentage,
                            stage.Amount,
                            stage.Invoices.Any() ? string.Join(", ", stage.Invoices.Select(i => i.InvoiceNumber)) : "N/A",
                            stage.PaymentReceived,
                            stage.Amount - stage.PaymentReceived,  // Calculate outstanding amount
                            stage.Status.ToString()
                        );
                    }

                    ws.Cell(row, 1).InsertTable(stagesTable);
                    row += stagesTable.Rows.Count + 2;
                }

                // Project Cashflow Section
                ws.Cell(row, 1).Value = "Project Cashflow";
                ws.Cell(row, 1).Style.Font.Bold = true;
                ws.Cell(row, 1).Style.Font.FontSize = 14;
                row++;

                ws.Cell(row, 1).Value = "Cashflow Amount (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProjectCashflow.CashflowAmount;
                row++;

                ws.Cell(row, 1).Value = "Cashflow Percentage (%)";
                ws.Cell(row, 2).Value = dashboard.ProjectCashflow.CashflowPercentage;
                row++;

                ws.Cell(row, 1).Value = "Total Paid To Contractors (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProjectCashflow.TotalPaidToContractors;
                row++;

                ws.Cell(row, 1).Value = "Total Received From Client (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProjectCashflow.TotalReceivedFromClient;
                row += 2;

                // Profit Margin Section
                ws.Cell(row, 1).Value = "Profit Margin";
                ws.Cell(row, 1).Style.Font.Bold = true;
                ws.Cell(row, 1).Style.Font.FontSize = 14;
                row++;

                ws.Cell(row, 1).Value = "Project Value (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProfitMargin.ProjectValue;
                row++;

                ws.Cell(row, 1).Value = "Project Costing (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProfitMargin.ProjectCosting;
                row++;

                ws.Cell(row, 1).Value = "Project Profit Margin (MYR)";
                ws.Cell(row, 2).Value = dashboard.ProfitMargin.ProjectProfitMargin;
                row++;

                ws.Cell(row, 1).Value = "Project Profit Margin Percentage (%)";
                ws.Cell(row, 2).Value = dashboard.ProfitMargin.ProjectProfitMarginPercentage;

                ws.Columns().AdjustToContents();

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    return stream.ToArray();
                }
            }
        }

        /// <summary>
        /// Determines the current payment stage for a project based on ProjectPaymentTimeline
        /// Returns the highest stage number that has a DueDate set in the timeline
        /// </summary>
        private async Task<int?> GetCurrentPaymentStageNumberAsync(Guid projectId)
        {
            // Get the highest stage number from payment timeline records with DueDate set
            var currentStageNumber = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                .Table(true)
                .Include(pt => pt.ProjectPaymentTermStage)
                .Where(pt => pt.ProjectId == projectId && pt.DueDate.HasValue)
                .Select(pt => (int?)pt.ProjectPaymentTermStage.StageNumber)
                .MaxAsync();

            return currentStageNumber;
        }

        /// <summary>
        /// Determines if a payment stage is overdue based on invoice due dates or payment timeline
        /// </summary>
        private async Task<bool> IsStageOverdueAsync(Guid projectPaymentTermStageId, List<ClientInvoice> stageInvoices)
        {
            // First check invoice due dates
            if (stageInvoices.Any(i => i.DueDate.HasValue && i.DueDate.Value.Date < DateTime.UtcNow.Date))
            {
                return true;
            }

            // If no invoices or no invoice due dates, check ProjectPaymentTimeline
            var paymentTimeline = await _tenantUow.GetRepository<ProjectPaymentTimeline>()
                .Table(true)
                .FirstOrDefaultAsync(pt => pt.ProjectPaymentTermStageId == projectPaymentTermStageId);

            if (paymentTimeline != null &&
                paymentTimeline.DueDate.HasValue &&
                paymentTimeline.DueDate.Value.Date < DateTime.UtcNow.Date)
            {
                return true;
            }

            return false;
        }
    }
}
