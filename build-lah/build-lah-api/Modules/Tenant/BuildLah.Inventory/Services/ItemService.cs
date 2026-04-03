using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using BuildLah.Inventory.Dtos;
using BuildLah.Inventory.Dtos.Validators;
using BuildLah.Inventory.Models;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.TenantLog.Enums;
using BuildLah.TenantLog.Services;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.VisualBasic;
using System;
using System.Collections.Generic;
using System.Data;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Services
{
    public class ItemService : IItemService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;
        private readonly ITenantLogService _tenantLogService;

        public ItemService(ITenantUnitOfWork tenantUow, IMapper mapper, IErrorMessages errorMessages, ITenantLogService tenantLogService)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
            _tenantLogService = tenantLogService;
        }

        public async Task<ServiceResponse<bool>> AddItemAsync(Guid userId, CreateItemRequest model)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var validationResult = await new CreateItemRequestValidator().ValidateAsync(model);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var item = _mapper.Map<Item>(model);

            _tenantUow.BeginTransaction();

            try
            {
                await _tenantUow.GetRepository<Item>().InsertAsync(item);
                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Inventory,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                    Description = $"Item '{item.Name}' created successfully.",
                    CreatedBy = userId,
                    ModuleId = item.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Item
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteItemAsync(Guid userId, Guid itemId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var item = await _tenantUow.GetRepository<Item>()
                .Table(false)
                .FirstOrDefaultAsync(i => i.Id == itemId && !i.IsDeleted);

            if (item == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ITEM_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();
            try
            {
                await _tenantUow.GetRepository<Item>().DeleteAsync(item);
                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Inventory,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Delete,
                    Description = $"Item '{item.Name}' deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = item.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Item
                });

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PagedList<GetItemsResponse>>> GetItemsAsync(GetItemsRequest model)
        {
            var serviceResponse = new ServiceResponse<PagedList<GetItemsResponse>>();

            var itemQuery = _tenantUow.GetRepository<Item>().Table(true);

            if (!string.IsNullOrEmpty(model.Keywords))
            {
                itemQuery = itemQuery.Where(i => i.Name.ToLower().Contains(model.Keywords.Trim().ToLower()));
            }

            

            if (!string.IsNullOrEmpty(model.OrderBy))
            {
                itemQuery = itemQuery.SmartOrderBy(model.OrderBy, model.IsOrderByDesc);
            } 
            else
            {
                itemQuery = itemQuery.OrderByDescending(e => e.CreatedAt);
            }

            var totalCount = await itemQuery.CountAsync();

            var items = await itemQuery
                .Skip(model.Skip)
                .Take(model.Take)
                .ToListAsync();

            var itemResponses = _mapper.Map<List<GetItemsResponse>>(items);
            serviceResponse.Data = new PagedList<GetItemsResponse>(itemResponses, totalCount, model.Skip, model.Take);

            return serviceResponse;
        }

        public async Task<ServiceResponse<List<GetItemsResponse>>> GetAllItemsAsync()
        {
            var serviceResponse = new ServiceResponse<List<GetItemsResponse>>();

            var items = await _tenantUow.GetRepository<Item>().Table(true)
                .Where(i => !i.IsDeleted)
                .OrderBy(i => i.Name)
                .ToListAsync();

            var itemResponses = _mapper.Map<List<GetItemsResponse>>(items);
            serviceResponse.Data = itemResponses;

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetItemResponse>> GetItemByIdAsync(Guid itemId)
        {
            var serviceResponse = new ServiceResponse<GetItemResponse>();

            var item = await _tenantUow.GetRepository<Item>().Table(true)
                .FirstOrDefaultAsync(i => i.Id == itemId && !i.IsDeleted);

            if (item == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ITEM_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var itemResponse = _mapper.Map<GetItemResponse>(item);
            serviceResponse.Data = itemResponse;
            return serviceResponse;
        }

        public async Task<ServiceResponse<GetItemResponse>> UpdateItemAsync(Guid userId, Guid itemId, CreateItemRequest model)
        {
            var serviceResponse = new ServiceResponse<GetItemResponse>();

            if (model == null || string.IsNullOrWhiteSpace(model.Name))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_NAME_REQ.ToString()));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();
            var itemRepo = _tenantUow.GetRepository<Item>();

            var item = await itemRepo.Table(false).FirstOrDefaultAsync(i => i.Id == itemId && !i.IsDeleted);
            if (item == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ITEM_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            try
            {
                item = _mapper.Map<Item>(model);
                await itemRepo.UpdateAsync(item);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantLog.Enums.TenantModuleType.Inventory,
                    TenantAction = TenantLog.Enums.TenantAuditAction.Update,
                    Description = $"Item '{item.Name}' updated successfully.",
                    CreatedBy = userId,
                    ModuleId = item.Id.ToString(),
                    SubModule = TenantLog.Enums.TenantSubModule.Item
                });

                serviceResponse.Data = _mapper.Map<GetItemResponse>(item);
                _tenantUow.CommitTransaction();
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportItems(GetItemsRequest model)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            var itemQuery = _tenantUow.GetRepository<Item>().Table(true);

            if (!string.IsNullOrEmpty(model.Keywords))
            {
                itemQuery = itemQuery.Where(i => i.Name.ToLower().Contains(model.Keywords.Trim().ToLower()));
            }

            itemQuery = itemQuery.OrderByDescending(e => e.CreatedAt);

            if (!string.IsNullOrEmpty(model.OrderBy))
            {
                itemQuery = itemQuery.SmartOrderBy(model.OrderBy, model.IsOrderByDesc);
            }

            var items = await itemQuery
                .ToListAsync();

            if (items.Count == 0)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ITEM_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var itemResponses = _mapper.Map<List<ExportItemModel>>(items);

            var excelData = ConstructExcel(itemResponses);
            serviceResponse.Data = excelData;

            return serviceResponse;
        }

        private DataTable ConstructDataTable(List<ExportItemModel> items)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("No.", typeof(int));
            dataTable.Columns.Add("Item Name");
            dataTable.Columns.Add("Description");
            dataTable.Columns.Add("Unit");
            dataTable.Columns.Add("Price Per Unit");
            dataTable.Columns.Add("Rate Changeable");
            dataTable.Columns.Add("Tax");
            dataTable.Columns.Add("Complimentary Gift");
            dataTable.Columns.Add("Item Created Date", typeof(DateTime));
            dataTable.Columns.Add("Item Modified Date", typeof(DateTime));

            for (int i = 0; i < items.Count(); i++)
            {
                var item = items[i];

                var columns = new List<object>
                {
                    i + 1,
                    item.Name,
                    item.Description,
                    item.Unit,
                    item.PricePerUnit,
                    item.RateChangeable,
                    item.Tax?.ToString() ?? "",
                    item.ComplimentaryGift?.ToString() ?? "",
                    item.CreatedAt,
                    (item.ModifiedAt != null && item.ModifiedAt.HasValue) ? item.ModifiedAt.Value : (DateTime?)null
                };

                dataTable.Rows.Add(columns.ToArray());
            }

            return dataTable;
        }

        private byte[] ConstructExcel(List<ExportItemModel> items)
        {
            var dataTable = ConstructDataTable(items);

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
                xlTable.Column(9).Style.DateFormat.SetFormat("dd/mm/yyyy");
                xlTable.Column(10).Style.DateFormat.SetFormat("dd/mm/yyyy");

                ws.Columns().AdjustToContents();

                using (var ms = new MemoryStream())
                {
                    xLWorkbook.SaveAs(ms);
                    return ms.ToArray();
                }
            }
        }

        public async Task<ServiceResponse<BatchUploadItemResponse>> BatchUploadItemsAsync(Guid userId, BatchUploadItemRequest model)
        {
            var serviceResponse = new ServiceResponse<BatchUploadItemResponse>();
            var response = new BatchUploadItemResponse();

            const int MaxRows = 1000;
            const int MaxItemNameLength = 2000;

            if (model?.File == null || model.File.Length == 0)
            {
                serviceResponse.AddError(_errorMessages.BadRequest("File is empty or not provided"));
                return serviceResponse;
            }

            try
            {
                using var stream = new MemoryStream();
                await model.File.CopyToAsync(stream);
                stream.Position = 0;

                using var workbook = new XLWorkbook(stream);
                var worksheet = workbook.Worksheet(1);

                // Validate headers
                var headerRow = worksheet.Row(1);
                var expectedHeaders = new[] { "Item Name (Mandatory)", "Description (Optional)", "Measure Unit (Mandatory)", "Rate (Mandatory)", "Rate Changeable (Mandatory)", "Tax (Optional)", "Complimentary Gift (Optional)" };

                for (int i = 0; i < expectedHeaders.Length; i++)
                {
                    var actualHeader = headerRow.Cell(i + 1).GetString();
                    if (actualHeader != expectedHeaders[i])
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest($"Expected header '{expectedHeaders[i]}' in column {(char)('A' + i)}, found '{actualHeader}'"));
                        return serviceResponse;
                    }
                }

                var rowCount = worksheet.RowsUsed().Count() - 2; // Exclude header and instruction row
                response.TotalRows = rowCount;

                if (rowCount > MaxRows)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest($"Maximum {MaxRows} rows allowed. File contains {rowCount} rows."));
                    return serviceResponse;
                }

                var existingItems = await _tenantUow.GetRepository<Item>()
                    .Table(true)
                    .ToListAsync();

                var itemsToCreate = new List<Item>();
                var itemsToUpdate = new List<Item>();
                int rowNumber = 3;

                foreach (var row in worksheet.RowsUsed().Skip(2)) // Skip header and instruction row
                {
                    var itemName = row.Cell(1).GetString().Trim();
                    var description = row.Cell(2).GetString().Trim();
                    var unitStr = row.Cell(3).GetString().Trim();
                    var priceStr = row.Cell(4).GetString().Trim();
                    var rateChangeableStr = row.Cell(5).GetString().Trim();
                    var taxStr = row.Cell(6).GetString().Trim();
                    var complimentaryGiftStr = row.Cell(7).GetString().Trim();

                    bool shouldSkip = false;
                    bool hasError = false;
                    bool shouldEdit = false;

                    // Validate item name
                    if (string.IsNullOrWhiteSpace(itemName))
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Item Name",
                            Message = "Item name is required"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    else if (itemName.Length > MaxItemNameLength)
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Item Name",
                            Message = $"Item name exceeds {MaxItemNameLength} characters"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    else if (existingItems.Any(i => i.Name.Equals(itemName, StringComparison.OrdinalIgnoreCase)))
                    {
                        shouldEdit = true;
                    }
                    else if (itemsToCreate.Any(i => i.Name.Equals(itemName, StringComparison.OrdinalIgnoreCase)))
                    {
                        // Duplicate item in current batch - skip it
                        response.Skipped.Add(new BatchUploadSkippedItem
                        {
                            Row = rowNumber,
                            Name = itemName,
                            Reason = "Duplicate item in upload file"
                        });
                        response.SkippedCount++;
                        shouldSkip = true;
                    }

                    // Validate unit
                    if (!shouldSkip && !hasError)
                    {
                        if (string.IsNullOrWhiteSpace(unitStr))
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Unit",
                                Message = "Unit is required"
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                    }

                    // Validate price
                    decimal price = 0;
                    if (!shouldSkip && !hasError)
                    {
                        if (string.IsNullOrWhiteSpace(priceStr) || !decimal.TryParse(priceStr, out price))
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Price Per Unit",
                                Message = "Valid price per unit is required"
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                        else if (price < 0)
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Price Per Unit",
                                Message = "Price per unit must be greater than or equal to 0"
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                    }

                    // Validate Rate Changeable (mandatory)
                    bool rateChangeable = false;
                    if (!shouldSkip && !hasError)
                    {
                        if (string.IsNullOrWhiteSpace(rateChangeableStr))
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Rate Changeable",
                                Message = ErrorCode.ERR_ITEM_RATE_CHANGEABLE_REQUIRED.ToString()
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                        else if (rateChangeableStr == "1" || rateChangeableStr.Equals("true", StringComparison.OrdinalIgnoreCase))
                        {
                            rateChangeable = true;
                        }
                        else if (rateChangeableStr == "0" || rateChangeableStr.Equals("false", StringComparison.OrdinalIgnoreCase))
                        {
                            rateChangeable = false;
                        }
                        else
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Rate Changeable",
                                Message = ErrorCode.ERR_ITEM_RATE_CHANGEABLE_REQUIRED.ToString()
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                    }

                    // Validate Tax (optional)
                    bool? tax = null;
                    if (!shouldSkip && !hasError && !string.IsNullOrWhiteSpace(taxStr))
                    {
                        if (taxStr == "1" || taxStr.Equals("true", StringComparison.OrdinalIgnoreCase))
                        {
                            tax = true;
                        }
                        else if (taxStr == "0" || taxStr.Equals("false", StringComparison.OrdinalIgnoreCase))
                        {
                            tax = false;
                        }
                        else
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Tax",
                                Message = ErrorCode.ERR_ITEM_TAX_INVALID.ToString()
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                    }

                    // Validate Complimentary Gift (optional)
                    bool? complimentaryGift = null;
                    if (!shouldSkip && !hasError && !string.IsNullOrWhiteSpace(complimentaryGiftStr))
                    {
                        if (complimentaryGiftStr == "1" || complimentaryGiftStr.Equals("true", StringComparison.OrdinalIgnoreCase))
                        {
                            complimentaryGift = true;
                        }
                        else if (complimentaryGiftStr == "0" || complimentaryGiftStr.Equals("false", StringComparison.OrdinalIgnoreCase))
                        {
                            complimentaryGift = false;
                        }
                        else
                        {
                            response.Errors.Add(new BatchUploadError
                            {
                                Row = rowNumber,
                                Field = "Complimentary Gift",
                                Message = ErrorCode.ERR_ITEM_COMPLIMENTARY_GIFT_INVALID.ToString()
                            });
                            response.ErrorCount++;
                            hasError = true;
                        }
                    }

                    // Add to create list if no errors or skips
                    if (!hasError && !shouldSkip && !shouldEdit)
                    {
                        itemsToCreate.Add(new Item
                        {
                            Name = itemName,
                            Description = description,
                            Unit = unitStr,
                            PricePerUnit = price,
                            RateChangeable = rateChangeable,
                            Tax = tax,
                            ComplimentaryGift = complimentaryGift,
                            CreatedAt = DateTime.UtcNow
                        });
                    } 
                    else if (!hasError && !shouldSkip && shouldEdit)
                    {
                           itemsToUpdate.Add(new Item
                           {
                               Name = itemName,
                               Description = description,
                               Unit = unitStr,
                               PricePerUnit = price,
                               RateChangeable = rateChangeable,
                               Tax = tax,
                               ComplimentaryGift = complimentaryGift,
                               ModifiedAt = DateTime.UtcNow
                           });
                    }

                    rowNumber++;
                }

                try
                {
                    _tenantUow.BeginTransaction();

                    if (itemsToCreate.Any()) {
                        await _tenantUow.GetRepository<Item>().InsertAsync(itemsToCreate);

                        response.SuccessCount = itemsToCreate.Count;

                        // Log batch creation
                        await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                        {
                            TenantModuleType = TenantLog.Enums.TenantModuleType.Inventory,
                            TenantAction = TenantLog.Enums.TenantAuditAction.Create,
                            Description = $"Batch upload: {response.SuccessCount} items created successfully.",
                            CreatedBy = userId,
                            ModuleId = new Guid().ToString(),
                            SubModule = TenantLog.Enums.TenantSubModule.Item
                        });
                    }

                    if (itemsToUpdate.Any())
                    {
                        foreach (var cat in itemsToUpdate)
                        {
                            var existingItem = existingItems.FirstOrDefault(i => i.Name.Equals(cat.Name, StringComparison.OrdinalIgnoreCase));
                            if (existingItem != null)
                            {
                                existingItem.Description = cat.Description;
                                existingItem.Unit = cat.Unit;
                                existingItem.PricePerUnit = cat.PricePerUnit;
                                existingItem.RateChangeable = cat.RateChangeable;
                                existingItem.Tax = cat.Tax;
                                existingItem.ComplimentaryGift = cat.ComplimentaryGift;
                                existingItem.ModifiedAt = DateTime.UtcNow;
                                await _tenantUow.GetRepository<Item>().UpdateAsync(existingItem);
                                response.EditedCount++;
                            }
                        }
                        await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                        {
                            TenantModuleType = TenantModuleType.Inventory,
                            TenantAction = TenantAuditAction.Update,
                            Description = $"Batch upload: {response.EditedCount} categories updated successfully.",
                            CreatedBy = userId,
                            ModuleId = new Guid().ToString(),
                            SubModule = TenantSubModule.Category
                        });
                    }

                    _tenantUow.CommitTransaction();
                }
                catch (Exception ex)
                {
                    _tenantUow.RollbackTransaction();
                    serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                    return serviceResponse;
                }

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception($"Error parsing Excel file: {ex.Message}"));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> DownloadItemTemplateAsync()
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                using var workbook = new XLWorkbook();

                // Create Items worksheet
                var worksheet = workbook.Worksheets.Add("Items");

                // Row 1: Add headers
                worksheet.Cell(1, 1).Value = "Item Name (Mandatory)";
                worksheet.Cell(1, 2).Value = "Description (Optional)";
                worksheet.Cell(1, 3).Value = "Measure Unit (Mandatory)";
                worksheet.Cell(1, 4).Value = "Rate (Mandatory)";
                worksheet.Cell(1, 5).Value = "Rate Changeable (Mandatory)";
                worksheet.Cell(1, 6).Value = "Tax (Optional)";
                worksheet.Cell(1, 7).Value = "Complimentary Gift (Optional)";

                // Format headers
                var headerRange = worksheet.Range(1, 1, 1, 7);
                headerRange.Style.Font.Bold = true;
                headerRange.Style.Fill.BackgroundColor = XLColor.LightGray;
                headerRange.Style.Alignment.WrapText = true;

                // Row 2: Add instruction/guide descriptions
                worksheet.Cell(2, 1).Value = "If item name is found in the system, it will update the item. If it's not found, it will insert a new item.";
                worksheet.Cell(2, 1).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 1).Style.Font.FontSize = 9;
                worksheet.Cell(2, 1).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 2).Value = "Not mandatory to fill in, but description value will be shown in quotation line";
                worksheet.Cell(2, 2).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 2).Style.Font.FontSize = 9;
                worksheet.Cell(2, 2).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 3).Value = "Download measure unit sheet and input this column based on the abbreviation column i.e. SQFT, FT, etc.";
                worksheet.Cell(2, 3).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 3).Style.Font.FontSize = 9;
                worksheet.Cell(2, 3).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 4).Value = "Item costing price";
                worksheet.Cell(2, 4).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 4).Style.Font.FontSize = 9;
                worksheet.Cell(2, 4).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 5).Value = "0. Cannot change rate\n1. Can change rate input using the number (can change means the quotation rate can be edit)";
                worksheet.Cell(2, 5).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 5).Style.Font.FontSize = 9;
                worksheet.Cell(2, 5).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 6).Value = "Click 'Show all templates' and input ID column of 'Tax'. Leave blank if there are no tax applied";
                worksheet.Cell(2, 6).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 6).Style.Font.FontSize = 9;
                worksheet.Cell(2, 6).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 7).Value = "0. Not allow as complimentary gift\n1. Allow as complimentary gift to go using the number. Default will be 0";
                worksheet.Cell(2, 7).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 7).Style.Font.FontSize = 9;
                worksheet.Cell(2, 7).Style.Alignment.WrapText = true;

                // Set row height for instruction row
                worksheet.Row(2).Height = 60;

                // Add example rows (starting from row 3)
                worksheet.Cell(3, 1).Value = "Cement";
                worksheet.Cell(3, 2).Value = "Portland cement for construction";
                worksheet.Cell(3, 3).Value = "Kg";
                worksheet.Cell(3, 4).Value = 100.00;
                worksheet.Cell(3, 5).Value = 1;
                worksheet.Cell(3, 6).Value = 1;
                worksheet.Cell(3, 7).Value = 0;

                worksheet.Cell(4, 1).Value = "Floor Tiles";
                worksheet.Cell(4, 2).Value = "Ceramic floor tiles 300x300mm";
                worksheet.Cell(4, 3).Value = "Sqft";
                worksheet.Cell(4, 4).Value = 50.00;
                worksheet.Cell(4, 5).Value = 0;
                worksheet.Cell(4, 6).Value = "";
                worksheet.Cell(4, 7).Value = "";

                worksheet.Cell(5, 1).Value = "Hammer";
                worksheet.Cell(5, 2).Value = "Claw hammer with steel handle";
                worksheet.Cell(5, 3).Value = "Unit";
                worksheet.Cell(5, 4).Value = 25.00;
                worksheet.Cell(5, 5).Value = 1;
                worksheet.Cell(5, 6).Value = 0;
                worksheet.Cell(5, 7).Value = 1;

                // Auto-fit columns
                worksheet.Columns().AdjustToContents();

                // Create Unit Legend worksheet
                var legendSheet = workbook.Worksheets.Add("Unit Legend");

                // Add legend title
                legendSheet.Cell(1, 1).Value = "Measurement Unit Legend";
                legendSheet.Cell(1, 1).Style.Font.Bold = true;
                legendSheet.Cell(1, 1).Style.Font.FontSize = 14;

                // Add legend headers
                legendSheet.Cell(3, 1).Value = "Unit Code";
                legendSheet.Cell(3, 2).Value = "Description";
                var legendHeaderRange = legendSheet.Range(3, 1, 3, 2);
                legendHeaderRange.Style.Font.Bold = true;
                legendHeaderRange.Style.Fill.BackgroundColor = XLColor.LightBlue;

                // Add unit descriptions
                legendSheet.Cell(4, 1).Value = "None";
                legendSheet.Cell(4, 2).Value = "No specific unit";

                legendSheet.Cell(5, 1).Value = "Kg";
                legendSheet.Cell(5, 2).Value = "Kilogram (weight measurement)";

                legendSheet.Cell(6, 1).Value = "Sqft";
                legendSheet.Cell(6, 2).Value = "Square Feet (area measurement)";

                legendSheet.Cell(7, 1).Value = "Fr";
                legendSheet.Cell(7, 2).Value = "Feet (linear measurement)";

                legendSheet.Cell(8, 1).Value = "Ft";
                legendSheet.Cell(8, 2).Value = "Feet (linear measurement)";

                legendSheet.Cell(9, 1).Value = "Ls";
                legendSheet.Cell(9, 2).Value = "Lump Sum (single total amount for entire work scope)";

                legendSheet.Cell(10, 1).Value = "M";
                legendSheet.Cell(10, 2).Value = "Meter (linear measurement)";

                legendSheet.Cell(11, 1).Value = "Month";
                legendSheet.Cell(11, 2).Value = "Month (time-based measurement)";

                legendSheet.Cell(12, 1).Value = "Nos";
                legendSheet.Cell(12, 2).Value = "Number of Units (counting individual items/pieces)";

                legendSheet.Cell(13, 1).Value = "Unit";
                legendSheet.Cell(13, 2).Value = "Unit (general counting unit)";

                legendSheet.Cell(14, 1).Value = "View";
                legendSheet.Cell(14, 2).Value = "View (typically for inspection or viewing services)";

                legendSheet.Cell(15, 1).Value = "Cm";
                legendSheet.Cell(15, 2).Value = "Centimeter (linear measurement)";

                legendSheet.Cell(16, 1).Value = "Mth";
                legendSheet.Cell(16, 2).Value = "Month (alternative abbreviation)";

                legendSheet.Cell(17, 1).Value = "Sf";
                legendSheet.Cell(17, 2).Value = "Square Feet (alternative abbreviation)";

                legendSheet.Cell(18, 1).Value = "Trip";
                legendSheet.Cell(18, 2).Value = "Trip (transportation/delivery measurement)";

                legendSheet.Cell(19, 1).Value = "MSquare";
                legendSheet.Cell(19, 2).Value = "M² - Square Meter (area measurement)";

                legendSheet.Cell(20, 1).Value = "MCube";
                legendSheet.Cell(20, 2).Value = "M³ - Cubic Meter (volume measurement)";

                legendSheet.Cell(21, 1).Value = "Project";
                legendSheet.Cell(21, 2).Value = "Project (entire project scope)";

                legendSheet.Cell(22, 1).Value = "Set";
                legendSheet.Cell(22, 2).Value = "Set (collection of items sold together)";

                legendSheet.Cell(23, 1).Value = "Roll";
                legendSheet.Cell(23, 2).Value = "Roll (rolled materials like fabric, wire, etc.)";

                legendSheet.Cell(24, 1).Value = "Job";
                legendSheet.Cell(24, 2).Value = "Job (per job/task basis)";

                legendSheet.Cell(25, 1).Value = "Floor";
                legendSheet.Cell(25, 2).Value = "Floor (per floor level)";

                legendSheet.Cell(26, 1).Value = "Room";
                legendSheet.Cell(26, 2).Value = "Room (per room basis)";

                legendSheet.Cell(27, 1).Value = "Inch";
                legendSheet.Cell(27, 2).Value = "Inch (linear measurement)";

                legendSheet.Cell(28, 1).Value = "Lot";
                legendSheet.Cell(28, 2).Value = "Lot (batch or group of items)";

                legendSheet.Cell(29, 1).Value = "Pieces";
                legendSheet.Cell(29, 2).Value = "Pieces (individual pieces)";

                legendSheet.Cell(30, 1).Value = "Step";
                legendSheet.Cell(30, 2).Value = "Step (per step/stair)";

                legendSheet.Cell(31, 1).Value = "Day";
                legendSheet.Cell(31, 2).Value = "Day (daily rate/measurement)";

                legendSheet.Cell(32, 1).Value = "Pax";
                legendSheet.Cell(32, 2).Value = "Pax (per person - from Latin 'passengers')";

                legendSheet.Cell(33, 1).Value = "Bottle";
                legendSheet.Cell(33, 2).Value = "Bottle (bottled items)";

                legendSheet.Cell(34, 1).Value = "Mm";
                legendSheet.Cell(34, 2).Value = "Millimeter (linear measurement)";

                legendSheet.Cell(35, 1).Value = "User";
                legendSheet.Cell(35, 2).Value = "User (per user basis)";

                // Auto-fit legend columns
                legendSheet.Columns().AdjustToContents();
                legendSheet.Column(2).Width = 60;

                using var stream = new MemoryStream();
                workbook.SaveAs(stream);
                serviceResponse.Data = stream.ToArray();

                return await Task.FromResult(serviceResponse);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> ToggleItemUnit(Guid itemUnitId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            
            var itemUnit = await _tenantUow.GetRepository<Domains.ItemUnit>().Table(false)
                .FirstOrDefaultAsync(e => e.Id == itemUnitId);

            if (itemUnit == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ITEM_UNIT_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            itemUnit.isActive = !itemUnit.isActive;

            await _tenantUow.GetRepository<Domains.ItemUnit>().UpdateAsync(itemUnit);

            serviceResponse.Data = true;
            return serviceResponse;
        }

        public async Task<ServiceResponse<List<GetItemUnitsResponse>>> GetItemUnits(bool? isActive)
        {
            var serviceResponse = new ServiceResponse<List<GetItemUnitsResponse>>();

            var itemQuery = _tenantUow.GetRepository<Domains.ItemUnit>().Table(false).AsQueryable();

            if (isActive.HasValue)
            {
                itemQuery = itemQuery.Where(i => i.isActive == isActive.Value);
            }

            var itemUnits = await itemQuery.ToListAsync();
            serviceResponse.Data = _mapper.Map<List<GetItemUnitsResponse>>(itemUnits);
            return serviceResponse; 
        }
    }    
}
