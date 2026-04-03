using System.Data;
using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.Lead.Domains;
using BuildLah.Lead.Models;
using BuildLah.Lead.Dtos.Validators;
using BuildLah.Tenant.Domains;
using BuildLah.ThirdParty.Domains;
using BuildLah.ThirdParty.Services;
using BuildLah.Attachment.Services;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace BuildLah.Lead.Services
{
    public class LeadService : ILeadService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessages;
        private readonly IMapper _mapper;
        private readonly IThirdPartyService _thirdPartyService;
        private readonly IAttachmentService _attachmentService;
        private readonly ILogger<LeadService> _logger;

        public LeadService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessages,
            IMapper mapper,
            IThirdPartyService thirdPartyService,
            IAttachmentService attachmentService,
            ILogger<LeadService> logger)
        {
            _tenantUow = tenantUow;
            _errorMessages = errorMessages;
            _mapper = mapper;
            _thirdPartyService = thirdPartyService;
            _attachmentService = attachmentService;
            _logger = logger;
        }

        public async Task<ServiceResponse<CreateLeadResponse>> CreateLeadAsync(CreateLeadRequest request)
        {
            _logger.LogInformation("Creating new lead with handler {HandlerId}", request?.HandlerId);
            var serviceResponse = new ServiceResponse<CreateLeadResponse>();

            if (request == null)
            {
                _logger.LogWarning("CreateLeadAsync called with null request");
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateLeadRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                _tenantUow.BeginTransaction();

                // Validate Handler exists
                var handler = await _tenantUow.GetRepository<TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(h => h.Id == request.HandlerId);

                if (handler == null)
                {
                    _tenantUow.RollbackTransaction();
                    _logger.LogWarning("Handler not found with ID {HandlerId}", request.HandlerId);
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Create Client first
                _logger.LogDebug("Creating client for lead");
                var clientResponse = await _thirdPartyService.CreateClientAsync(request.Client);
                if (clientResponse.Result != Commons.Result.Succeeded)
                {
                    _tenantUow.RollbackTransaction();
                    _logger.LogError("Failed to create client for lead: {Error}", clientResponse.Error);
                    serviceResponse.AddError(clientResponse.Error);
                    return serviceResponse;
                }
                _logger.LogDebug("Successfully created client with ID {ClientId}", clientResponse.Data.Id);

                // Create Property second
                var property = _mapper.Map<Property>(request.Property);
                await _tenantUow.GetRepository<Property>().InsertAsync(property);

                // Create Lead
                var lead = _mapper.Map<Domains.Lead>(request);
                lead.PropertyId = property.Id;
                lead.ClientId = clientResponse.Data.Id;
                lead.CreatedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<Domains.Lead>().InsertAsync(lead);

                // Commit the transaction
                _tenantUow.CommitTransaction();

                // Load the created lead with related data for response
                var createdLead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .Include(l => l.Property)
                    .Include(l => l.Handler)
                    .Include(l => l.Client)
                    .FirstOrDefaultAsync(l => l.Id == lead.Id);

                serviceResponse.Data = _mapper.Map<CreateLeadResponse>(createdLead);
                _logger.LogInformation("Successfully created lead with ID {LeadId}", createdLead.Id);
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                _logger.LogError(ex, "Error creating lead");
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetLeadResponse>> UpdateLeadAsync(UpdateLeadRequest request)
        {
            var serviceResponse = new ServiceResponse<GetLeadResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateLeadRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var existingLead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(false)
                    .Include(l => l.Property)
                    .FirstOrDefaultAsync(l => l.Id == request.Id);

                if (existingLead == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate Handler exists
                var handler = await _tenantUow.GetRepository<TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(h => h.Id == request.HandlerId);

                if (handler == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Update Client through third party service
                request.Client.Id = existingLead.ClientId;
                var clientResponse = await _thirdPartyService.UpdateClientAsync(request.Client);
                if (clientResponse.Result != Commons.Result.Succeeded)
                {
                    serviceResponse.AddError(clientResponse.Error);
                    return serviceResponse;
                }

                // Update Property
                _mapper.Map(request.Property, existingLead.Property);
                await _tenantUow.GetRepository<Property>().UpdateAsync(existingLead.Property);

                // Update Lead
                _mapper.Map(request, existingLead);
                existingLead.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Domains.Lead>().UpdateAsync(existingLead);

                // Get updated lead with all relations
                var updatedLead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .Include(l => l.Property)
                    .Include(l => l.Handler)
                    .Include(l => l.Client)
                    .Include(l => l.Activities)
                    .FirstOrDefaultAsync(l => l.Id == request.Id);

                serviceResponse.Data = _mapper.Map<GetLeadResponse>(updatedLead);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> DeleteLeadAsync(Guid leadId)
        {
            _logger.LogInformation("Deleting lead with ID {LeadId}", leadId);
            var serviceResponse = new ServiceResponse<bool>();

            if (leadId.Equals(Guid.Empty))
            {
                _logger.LogWarning("DeleteLeadAsync called with empty GUID");
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                _tenantUow.BeginTransaction();

                var existingLead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(false)
                    .Include(l => l.Property)
                    .FirstOrDefaultAsync(l => l.Id == leadId);

                if (existingLead == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<Domains.Lead>().DeleteAsync(existingLead);

                // Also delete the associated property
                if (existingLead.Property != null)
                {
                    await _tenantUow.GetRepository<Property>().DeleteAsync(existingLead.Property);
                }

                _tenantUow.CommitTransaction();
                serviceResponse.Data = true;
                _logger.LogInformation("Successfully deleted lead with ID {LeadId}", leadId);
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                _logger.LogError(ex, "Error deleting lead with ID {LeadId}", leadId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<PagedList<GetLeadsResponse>>> GetLeadsAsync(GetLeadsRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<GetLeadsResponse>>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new GetLeadsRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var query = _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .Include(l => l.Property)
                    .Include(l => l.Handler)
                    .Include(l => l.Client)
                    .AsQueryable();

                // Apply common filters using the helper method
                query = ApplyLeadFilters(query, request);

                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else
                {
                    query = query.OrderByDescending(e => e.CreatedAt);
                }

                var totalCount = await query.CountAsync();

                var leads = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                var mappedData = _mapper.Map<List<GetLeadsResponse>>(leads);
                serviceResponse.Data = new PagedList<GetLeadsResponse>(mappedData, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<List<GetLeadsResponse>>> GetAllActiveLeadsAsync()
        {
            var serviceResponse = new ServiceResponse<List<GetLeadsResponse>>();

            try
            {
                var leads = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .Include(l => l.Property)
                    .Include(l => l.Handler)
                    .Include(l => l.Client)
                    .Where(l => l.Status != LeadStatus.DroppedLead && l.Status != LeadStatus.ProjectClosed)
                    .OrderByDescending(l => l.CreatedAt)
                    .ToListAsync();

                var mappedData = _mapper.Map<List<GetLeadsResponse>>(leads);
                serviceResponse.Data = mappedData;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetLeadResponse>> GetLeadByIdAsync(Guid leadId)
        {
            var serviceResponse = new ServiceResponse<GetLeadResponse>();

            if (leadId.Equals(Guid.Empty))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var lead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .Include(l => l.Property)
                    .Include(l => l.Handler)
                    .Include(l => l.Client)
                    .Include(l => l.Activities)
                    .FirstOrDefaultAsync(l => l.Id == leadId);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<GetLeadResponse>(lead);
                
                // Get all attachments in parallel for better performance
                //await PopulateLeadAttachmentsAsync(response, leadId, lead.Activities);

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<byte[]>> ExportLeadsAsync(GetLeadsRequest request)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            var leadQuery = _tenantUow.GetRepository<Domains.Lead>()
                .Table(true)
                .Include(l => l.Property)
                .Include(l => l.Handler)
                .Include(l => l.Client)
                .AsQueryable();

            // Apply same filters as GetLeadsAsync using the helper method
            leadQuery = ApplyLeadFilters(leadQuery, request);

            var leads = await leadQuery.ToListAsync();

            if (leads.Count == 0)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var leadResponses = _mapper.Map<List<ExportLeadModel>>(leads);

            var excelData = ConstructExcel(leadResponses);
            serviceResponse.Data = excelData;

            return serviceResponse;
        }


        public async Task<ServiceResponse<PagedList<GetLeadActivitiesResponse>>> GetLeadActivitiesAsync(GetLeadActivitiesRequest request)
        {
            var serviceResponse = new ServiceResponse<PagedList<GetLeadActivitiesResponse>>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new GetLeadActivitiesRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Verify the lead exists by trying to get it directly
                var lead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .FirstOrDefaultAsync(l => l.Id == request.LeadId);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var query = _tenantUow.GetRepository<LeadActivity>()
                    .Table(true)
                    .Include(a => a.Attendees)
                        .ThenInclude(att => att.Attendee)
                    .Where(a => a.LeadId == request.LeadId);

                // Apply filters
                if (!string.IsNullOrWhiteSpace(request.Keywords))
                {
                    var keywords = request.Keywords.ToLower();
                    query = query.Where(a =>
                        a.ActivityName.ToLower().Contains(keywords) ||
                        a.Notes.ToLower().Contains(keywords) ||
                        a.ActivityLocation.ToLower().Contains(keywords));
                }


                if (request.Statuses != null && request.Statuses.Any())
                {
                    query = query.Where(a => request.Statuses.Contains(a.Status));
                }

                if (request.FromDate.HasValue)
                {
                    query = query.Where(a => a.FollowUpDate >= request.FromDate.Value.Date);
                }

                if (request.ToDate.HasValue)
                {
                    query = query.Where(a => a.FollowUpDate <= request.ToDate.Value.Date);
                }


                if (request.OrderBy != null)
                {
                    query = query.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                } else {
                    // Order by date descending by default
                    query = query.OrderByDescending(a => a.FollowUpDate).ThenByDescending(a => a.FollowUpTime);
                }

                var totalCount = await query.CountAsync();

                var activities = await query
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                var mappedData = _mapper.Map<List<GetLeadActivitiesResponse>>(activities);
                serviceResponse.Data = new PagedList<GetLeadActivitiesResponse>(mappedData, totalCount, request.Skip, request.Take);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<CreateLeadActivityResponse>> CreateLeadActivityAsync(Guid leadId, CreateLeadActivityRequest request)
        {
            var serviceResponse = new ServiceResponse<CreateLeadActivityResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateLeadActivityRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Verify the lead exists by trying to get it directly
                var lead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(true)
                    .FirstOrDefaultAsync(l => l.Id == leadId);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate that all attendee IDs exist as active TenantUsers
                if (request.AttendeeIds != null && request.AttendeeIds.Count() > 0)
                {
                    _logger.LogDebug("Validating {Count} attendee IDs: {AttendeeIds}",
                        request.AttendeeIds.Count(),
                        string.Join(", ", request.AttendeeIds));

                    var validAttendeeIds = await _tenantUow.GetRepository<TenantUser>()
                        .Table(true)
                        .Where(u => request.AttendeeIds.Contains(u.Id))
                        .Select(u => u.Id)
                        .ToListAsync();

                    _logger.LogDebug("Found {Count} valid attendees in database: {ValidIds}",
                        validAttendeeIds.Count(),
                        string.Join(", ", validAttendeeIds));

                    var invalidAttendeeIds = request.AttendeeIds.Except(validAttendeeIds).ToList();
                    if (invalidAttendeeIds.Count() > 0)
                    {
                        _logger.LogWarning("Invalid attendee IDs (not found or deleted): {InvalidIds}",
                            string.Join(", ", invalidAttendeeIds));
                        serviceResponse.AddError(_errorMessages.BadRequest($"The following attendee IDs were not found or are inactive: {string.Join(", ", invalidAttendeeIds)}"));
                        return serviceResponse;
                    }
                }

                _tenantUow.BeginTransaction();

                // Create the lead activity
                var leadActivity = _mapper.Map<LeadActivity>(request);
                leadActivity.LeadId = leadId;
                leadActivity.FollowUpDate = request.ActivityDate;
                leadActivity.FollowUpTime = request.ActivityTime;
                leadActivity.Notes = request.ActivitySummaryLog;

                await _tenantUow.GetRepository<LeadActivity>().InsertAsync(leadActivity);

                // Create attendee relationships
                if (request.AttendeeIds != null && request.AttendeeIds.Any())
                {
                    var attendees = request.AttendeeIds.Select(attendeeId => new LeadActivityAttendee
                    {
                        LeadActivityId = leadActivity.Id,
                        AttendeeId = attendeeId,
                        CreatedAt = DateTime.UtcNow
                    }).ToList();

                    await _tenantUow.GetRepository<LeadActivityAttendee>().InsertAsync(attendees);
                }

                _tenantUow.CommitTransaction();

                // Load the created activity with attendees
                var createdActivity = await _tenantUow.GetRepository<LeadActivity>()
                    .Table(true)
                    .Include(a => a.Attendees)
                    .FirstOrDefaultAsync(a => a.Id == leadActivity.Id);

                // Map to response
                serviceResponse.Data = _mapper.Map<CreateLeadActivityResponse>(createdActivity);
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetLeadActivityResponse>> GetLeadActivityByIdAsync(Guid leadActivityId)
        {
            var serviceResponse = new ServiceResponse<GetLeadActivityResponse>();

            if (leadActivityId.Equals(Guid.Empty))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var leadActivity = await _tenantUow.GetRepository<LeadActivity>()
                    .Table(true)
                    .Include(a => a.Lead)
                    .Include(a => a.Attendees)
                        .ThenInclude(att => att.Attendee)
                    .FirstOrDefaultAsync(a => a.Id == leadActivityId);

                if (leadActivity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_ACTIVITY_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<GetLeadActivityResponse>(leadActivity);

                // Get activity attachments using optimized helper
                await PopulateActivityAttachmentsAsync(response, leadActivityId);

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<UpdateLeadActivityResponse>> UpdateLeadActivityAsync(UpdateLeadActivityRequest request)
        {
            var serviceResponse = new ServiceResponse<UpdateLeadActivityResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateLeadActivityRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var existingLeadActivity = await _tenantUow.GetRepository<LeadActivity>()
                    .Table(false)
                    .Include(a => a.Attendees)
                    .FirstOrDefaultAsync(a => a.Id == request.Id);

                if (existingLeadActivity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_ACTIVITY_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate that all attendee IDs exist as active TenantUsers
                if (request.AttendeeIds != null && request.AttendeeIds.Any())
                {
                    _logger.LogDebug("Validating {Count} attendee IDs: {AttendeeIds}",
                        request.AttendeeIds.Count(),
                        string.Join(", ", request.AttendeeIds));

                    var validAttendeeIds = await _tenantUow.GetRepository<TenantUser>()
                        .Table(true)
                        .Where(u => request.AttendeeIds.Contains(u.Id))
                        .Select(u => u.Id)
                        .ToListAsync();

                    _logger.LogDebug("Found {Count} valid attendees in database: {ValidIds}",
                        validAttendeeIds.Count(),
                        string.Join(", ", validAttendeeIds));

                    var invalidAttendeeIds = request.AttendeeIds.Except(validAttendeeIds).ToList();
                    if (invalidAttendeeIds.Any())
                    {
                        _logger.LogWarning("Invalid attendee IDs (not found or deleted): {InvalidIds}",
                            string.Join(", ", invalidAttendeeIds));
                        serviceResponse.AddError(_errorMessages.BadRequest($"The following attendee IDs were not found or are inactive: {string.Join(", ", invalidAttendeeIds)}"));
                        return serviceResponse;
                    }
                }

                _tenantUow.BeginTransaction();

                // Update the lead activity basic properties
                _mapper.Map(request, existingLeadActivity);
                await _tenantUow.GetRepository<LeadActivity>().UpdateAsync(existingLeadActivity);

                // Update attendees - remove old ones and add new ones
                var existingAttendeeIds = existingLeadActivity.Attendees.Select(a => a.AttendeeId).ToList();
                var newAttendeeIds = request.AttendeeIds ?? new List<Guid>();

                // Find attendees to remove
                var attendeesToRemove = existingLeadActivity.Attendees
                    .Where(a => !newAttendeeIds.Contains(a.AttendeeId))
                    .ToList();

                // Find attendees to add
                var attendeeIdsToAdd = newAttendeeIds
                    .Except(existingAttendeeIds)
                    .ToList();

                // Remove old attendees
                if (attendeesToRemove.Any())
                {
                    await _tenantUow.GetRepository<LeadActivityAttendee>().DeleteAsync(attendeesToRemove);
                }

                // Add new attendees
                if (attendeeIdsToAdd.Any())
                {
                    var newAttendees = attendeeIdsToAdd.Select(attendeeId => new LeadActivityAttendee
                    {
                        LeadActivityId = request.Id,
                        AttendeeId = attendeeId,
                        CreatedAt = DateTime.UtcNow
                    }).ToList();

                    await _tenantUow.GetRepository<LeadActivityAttendee>().InsertAsync(newAttendees);
                }

                _tenantUow.CommitTransaction();

                // Get updated lead activity with all relations
                var updatedLeadActivity = await _tenantUow.GetRepository<LeadActivity>()
                    .Table(true)
                    .Include(a => a.Attendees)
                    .FirstOrDefaultAsync(a => a.Id == request.Id);

                serviceResponse.Data = _mapper.Map<UpdateLeadActivityResponse>(updatedLeadActivity);
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> DeleteLeadActivityAsync(Guid leadActivityId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (leadActivityId.Equals(Guid.Empty))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var existingLeadActivity = await _tenantUow.GetRepository<LeadActivity>()
                    .Table(false)
                    .FirstOrDefaultAsync(a => a.Id == leadActivityId);

                if (existingLeadActivity == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_ACTIVITY_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<LeadActivity>().DeleteAsync(existingLeadActivity);
                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }


        #region Private Methods

        /// <summary>
        /// Constructs a DataTable from lead data for Excel export
        /// </summary>
        private DataTable ConstructDataTable(List<ExportLeadModel> leads)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("No.", typeof(int));
            dataTable.Columns.Add("Source");
            dataTable.Columns.Add("Property Type");
            dataTable.Columns.Add("Property Name");
            dataTable.Columns.Add("Budget", typeof(decimal));
            dataTable.Columns.Add("Status");
            dataTable.Columns.Add("Handler");
            dataTable.Columns.Add("Client");
            dataTable.Columns.Add("Created Date", typeof(DateTime));
            dataTable.Columns.Add("Modified Date", typeof(DateTime));

            for (int i = 0; i < leads.Count(); i++)
            {
                var lead = leads[i];

                var columns = new List<object>
                {
                    i + 1,
                    lead.SourceDisplayName,
                    lead.PropertyTypeDisplayName,
                    lead.PropertyName,
                    lead.Budget,
                    lead.StatusDisplayName,
                    lead.HandlerName,
                    lead.ClientName,
                    lead.CreatedAt,
                    (lead.ModifiedAt != null && lead.ModifiedAt.HasValue) ? lead.ModifiedAt.Value : (DateTime?)null
                };

                dataTable.Rows.Add(columns.ToArray());
            }

            return dataTable;
        }

        /// <summary>
        /// Constructs Excel file from lead data
        /// </summary>
        private byte[] ConstructExcel(List<ExportLeadModel> leads)
        {
            var dataTable = ConstructDataTable(leads);

            using (var xLWorkbook = new XLWorkbook())
            {
                var ws = xLWorkbook.Worksheets.Add();
                int startRowNumber = 1;
                int startColumnNumber = 1;

                var tableStartCell = ws.Cell(startRowNumber, startColumnNumber);
                var xlTable = tableStartCell.InsertTable(dataTable);
                xlTable.Theme = XLTableTheme.None;
                xlTable.SetShowAutoFilter(false);
                xlTable.Style.Border.SetInsideBorder(XLBorderStyleValues.Thin);
                xlTable.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);
                xlTable.HeadersRow().AddToNamed("tableHeader");
                xlTable.Column(5).Style.NumberFormat.SetFormat("#,##0.00"); // Budget column
                xlTable.Column(9).Style.DateFormat.SetFormat("dd/mm/yyyy hh:mm:ss"); // Created Date
                xlTable.Column(10).Style.DateFormat.SetFormat("dd/mm/yyyy hh:mm:ss"); // Modified Date

                ws.Columns().AdjustToContents();

                using (var ms = new MemoryStream())
                {
                    xLWorkbook.SaveAs(ms);
                    return ms.ToArray();
                }
            }
        }

        /// <summary>
        /// Efficiently populates lead attachments using parallel processing and optimized queries
        /// </summary>
        //private async Task PopulateLeadAttachmentsAsync(GetLeadResponse response, Guid leadId, ICollection<LeadActivity> activities)
        //{
        //    // Create tasks for parallel execution
        //    var leadAttachmentsTask = GetAttachmentsAsync(leadId, AttachmentModule.Lead, null);
            
        //    var activityAttachmentTasks = activities.Select(activity => 
        //        GetAttachmentsAsync(activity.Id, AttachmentModule.Lead, AttachmentSubModule.Activity)
        //    ).ToList();

        //    // Execute all tasks in parallel
        //    var leadAttachments = await leadAttachmentsTask;
        //    var activityAttachmentResults = await Task.WhenAll(activityAttachmentTasks);

        //    // Flatten all activity attachments
        //    var allActivityAttachments = activityAttachmentResults.SelectMany(attachments => attachments).ToList();

        //    // Calculate counts in a single pass for better performance
        //    var leadPhotosCount = 0;
        //    var leadDocumentsCount = 0;
        //    var allPhotos = new List<AttachmentResponse>();
        //    var allDocuments = new List<AttachmentResponse>();

        //    // Process lead attachments
        //    foreach (var attachment in leadAttachments)
        //    {
        //        if (attachment.ContentCategory == ContentCategoryType.Photos.ToString())
        //        {
        //            leadPhotosCount++;
        //            allPhotos.Add(attachment);
        //        }
        //        else if (attachment.ContentCategory == ContentCategoryType.Documents.ToString())
        //        {
        //            leadDocumentsCount++;
        //            allDocuments.Add(attachment);
        //        }
        //    }

        //    // Process activity attachments
        //    foreach (var attachment in allActivityAttachments)
        //    {
        //        if (attachment.ContentCategory == ContentCategoryType.Photos.ToString())
        //        {
        //            allPhotos.Add(attachment);
        //        }
        //        else if (attachment.ContentCategory == ContentCategoryType.Documents.ToString())
        //        {
        //            allDocuments.Add(attachment);
        //        }
        //    }

        //    // Populate response object
        //    response.PhotosCount = leadPhotosCount;
        //    response.FilesCount = leadDocumentsCount;
        //    response.AllPhotosCount = allPhotos.Count;
        //    response.AllDocumentsCount = allDocuments.Count;
        //    response.AllAttachmentsCount = allPhotos.Count + allDocuments.Count;
        //    response.AllPhotos = allPhotos;
        //    response.AllDocuments = allDocuments;
        //}

        /// <summary>
        /// Efficiently retrieves activity attachments with error handling
        /// </summary>
        private async Task PopulateActivityAttachmentsAsync(GetLeadActivityResponse response, Guid activityId)
        {
            var attachmentsRequest = new GetAttachmentListRequest
            {
                ReferenceId = activityId,
                Module = AttachmentModule.Lead,
                SubModule = AttachmentSubModule.Activity
            };

            var attachmentResult = await _attachmentService.GetAttachmentListAsync(attachmentsRequest);
            
            if (attachmentResult.Result == Result.Succeeded)
            {
                var photos = new List<AttachmentResponse>();
                var documents = new List<AttachmentResponse>();

                // Single-pass categorization for better performance
                foreach (var attachment in attachmentResult.Data)
                {
                    if (attachment.ContentCategory == ContentCategoryType.Photos.ToString())
                    {
                        photos.Add(attachment);
                    }
                    else if (attachment.ContentCategory == ContentCategoryType.Documents.ToString())
                    {
                        documents.Add(attachment);
                    }
                }

                response.Photos = photos;
                response.Documents = documents;
            }
            else
            {
                response.Photos = new List<AttachmentResponse>();
                response.Documents = new List<AttachmentResponse>();
            }
        }

        /// <summary>
        /// Generic method to get attachments with consistent error handling
        /// </summary>
        private async Task<List<AttachmentResponse>> GetAttachmentsAsync(
            Guid referenceId, 
            AttachmentModule module, 
            AttachmentSubModule? subModule)
        {
            var request = new GetAttachmentListRequest
            {
                ReferenceId = referenceId,
                Module = module,
                SubModule = subModule
            };

            var result = await _attachmentService.GetAttachmentListAsync(request);
            return result.Result == Result.Succeeded ? result.Data : new List<AttachmentResponse>();
        }

        /// <summary>
        /// Applies common filters to lead queries for both GetLeads and ExportLeads
        /// </summary>
        private IQueryable<Domains.Lead> ApplyLeadFilters(IQueryable<Domains.Lead> query, GetLeadsRequest request)
        {
            // Apply filters using Keywords from PagedRequest instead of SearchTerm
            if (!string.IsNullOrWhiteSpace(request.Keywords))
            {
                var keywords = request.Keywords.ToLower();
                query = query.Where(l =>
                    l.Property.PropertyName.ToLower().Contains(keywords) ||
                    l.Handler.FullName.ToLower().Contains(keywords) ||
                    l.Client.Name.ToLower().Contains(keywords) ||
                    l.Remark.ToLower().Contains(keywords));
            }

            if (request.Sources != null && request.Sources.Any())
            {
                query = query.Where(l => request.Sources.Contains(l.Source));
            }

            if (request.Statuses != null && request.Statuses.Any())
            {
                query = query.Where(l => request.Statuses.Contains(l.Status));
            }

            if (request.PropertyTypes != null && request.PropertyTypes.Any())
            {
                query = query.Where(l => request.PropertyTypes.Contains(l.PropertyType));
            }

            if (request.HandlerIds != null && request.HandlerIds.Any())
            {
                query = query.Where(l => request.HandlerIds.Contains(l.HandlerId));
            }

            if (request.ClientIds != null && request.ClientIds.Any())
            {
                query = query.Where(l => request.ClientIds.Contains(l.ClientId));
            }

            if (request.MinBudget.HasValue)
            {
                query = query.Where(l => l.Budget >= request.MinBudget.Value);
            }

            if (request.MaxBudget.HasValue)
            {
                query = query.Where(l => l.Budget <= request.MaxBudget.Value);
            }

            if (request.FromDate.HasValue)
            {
                query = query.Where(l => l.CreatedAt >= request.FromDate.Value.Date);
            }

            if (request.ToDate.HasValue)
            {
                query = query.Where(l => l.CreatedAt <= request.ToDate.Value.Date);
            }

            return query;
        }

        #endregion

        #region Transfer Lead Handler

        public async Task<ServiceResponse<TransferLeadResponse>> TransferLeadAsync(Guid leadId, TransferLeadRequest request)
        {
            var serviceResponse = new ServiceResponse<TransferLeadResponse>();
            try
            {
                _tenantUow.BeginTransaction();

                // Get lead with current handler
                var lead = await _tenantUow.GetRepository<Domains.Lead>()
                    .Table(false)
                    .Include(x => x.Handler)
                    .FirstOrDefaultAsync(l => l.Id == leadId);

                if (lead == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_LEAD_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Store previous handler info
                var previousHandler = new GetHandlerResponse
                {
                    Id = lead.Handler.Id,
                    FullName = lead.Handler.FullName,
                    Email = lead.Handler.Email,
                    PhoneNumber = lead.Handler.PhoneNumber
                };

                // Get new handler and validate
                var newHandler = await _tenantUow.GetRepository<TenantUser>()
                    .Table(true)
                    .FirstOrDefaultAsync(u => u.Id == request.NewHandlerId && !u.IsDeleted);

                if (newHandler == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_HANDLER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Update lead handler
                lead.HandlerId = request.NewHandlerId;
                lead.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<Domains.Lead>().UpdateAsync(lead);

                // Create lead activity to log the transfer (as per user requirement)
                var activityRequest = new CreateLeadActivityRequest
                {
                    ActivityName = $"Lead transferred from {previousHandler.FullName} to {newHandler.FullName}",
                    ActivityDate = DateTime.UtcNow,
                    ActivityTime = DateTime.UtcNow.TimeOfDay,
                    Status = ActivityStatus.Completed,
                    AttendeeIds = new List<Guid> { request.NewHandlerId },
                    ActivityLocation = "System",
                    ActivitySummaryLog = request.Remarks ?? $"Lead handler changed from {previousHandler.FullName} to {newHandler.FullName}"
                };

                var activity = _mapper.Map<LeadActivity>(activityRequest);
                activity.LeadId = leadId;
                activity.CreatedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<LeadActivity>().InsertAsync(activity);

                _tenantUow.CommitTransaction();

                // Prepare response
                serviceResponse.Data = new TransferLeadResponse
                {
                    LeadId = leadId,
                    PreviousHandler = previousHandler,
                    NewHandler = new GetHandlerResponse
                    {
                        Id = newHandler.Id,
                        FullName = newHandler.FullName,
                        Email = newHandler.Email,
                        PhoneNumber = newHandler.PhoneNumber
                    },
                    TransferredAt = lead.ModifiedAt.Value,
                    Remarks = request.Remarks
                };

                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion
    }
}