using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using BuildLah.Inventory.Dtos;
using BuildLah.Inventory.Models;
using BuildLah.Library.Core;
using BuildLah.Library.Extensions;
using BuildLah.TenantLog.Enums;
using BuildLah.TenantLog.Services;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;
        private readonly ITenantLogService _tenantLogService;

        public CategoryService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessages,
            ITenantLogService tenantLogService)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
            _tenantLogService = tenantLogService;
        }

        public async Task<ServiceResponse<bool>> AddCategoryAsync(Guid userId, CreateCategoryRequest model)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (model == null || String.IsNullOrEmpty(model.Name))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NAME_IS_REQUIRED.ToString()));
                return serviceResponse;
            }

            var category = _mapper.Map<Category>(model);

            _tenantUow.BeginTransaction();

            try
            {
                await _tenantUow.GetRepository<Category>().InsertAsync(category);

                _tenantUow.CommitTransaction();

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest 
                {
                    TenantModuleType = TenantModuleType.Inventory,
                    TenantAction = TenantAuditAction.Create,
                    Description = $"Category '{model.Name}' created successfully.",
                    CreatedBy = userId,
                    ModuleId = category.Id.ToString(),
                    SubModule = TenantSubModule.Category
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

        public async Task<ServiceResponse<bool>> DeleteCategoryAsync(Guid userId, Guid categoryId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var category = await _tenantUow.GetRepository<Category>().Table(false).FirstOrDefaultAsync(c => c.Id == categoryId && !c.IsDeleted);

            if (category == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();
            
            try
            {
                await _tenantUow.GetRepository<Category>().DeleteAsync(category);

                _tenantUow.CommitTransaction();
                
                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantModuleType.Inventory,
                    TenantAction = TenantAuditAction.Delete,
                    Description = $"Category '{category.Name}' deleted successfully.",
                    CreatedBy = userId,
                    ModuleId = category.Id.ToString(),
                    SubModule = TenantSubModule.Category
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

        public async Task<ServiceResponse<PagedList<GetCategoriesResponse>>> GetCategoriesAsync(GetCategoriesRequest model)
        {
            var serviceResponse = new ServiceResponse<PagedList<GetCategoriesResponse>>();

            var categoryQuery = _tenantUow.GetRepository<Category>().Table(true);

            if (!string.IsNullOrEmpty(model.Keywords))
            {
                categoryQuery = categoryQuery.Where(i => i.Name.ToLower().Contains(model.Keywords.Trim().ToLower()));
            }

            if (!string.IsNullOrEmpty(model.OrderBy))
            {
                categoryQuery = categoryQuery.SmartOrderBy(model.OrderBy, model.IsOrderByDesc);
            } else
            {
                categoryQuery = categoryQuery.OrderByDescending(c => c.DisplayOrder);
            }

            var totalCount = await categoryQuery.CountAsync();

            var categories = await categoryQuery
                .Skip(model.Skip)
                .Take(model.Take)
                .ToListAsync();

            var categoriesResponses = _mapper.Map<List<GetCategoriesResponse>>(categories);
            serviceResponse.Data = new PagedList<GetCategoriesResponse>(categoriesResponses, totalCount, model.Skip, model.Take);

            return serviceResponse;
        }

        public async Task<ServiceResponse<List<GetCategoriesResponse>>> GetAllCategoriesAsync()
        {
            var serviceResponse = new ServiceResponse<List<GetCategoriesResponse>>();

            var categories = await _tenantUow.GetRepository<Category>().Table(true)
                .OrderByDescending(c => c.DisplayOrder)
                .ToListAsync();

            var categoriesResponses = _mapper.Map<List<GetCategoriesResponse>>(categories);
            serviceResponse.Data = categoriesResponses;

            return serviceResponse;
        }

        public async Task<ServiceResponse<GetCategoryResponse>> GetCategoryByIdAsync(Guid categoryId)
        {
            var serviceResponse = new ServiceResponse<GetCategoryResponse>();

            var category = await _tenantUow.GetRepository<Category>().Table(true)
                .FirstOrDefaultAsync(c => c.Id == categoryId && !c.IsDeleted);

            if (category == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var categoryResponse = _mapper.Map<GetCategoryResponse>(category);
            serviceResponse.Data = categoryResponse;
            return serviceResponse;
        }

        public async Task<ServiceResponse<GetCategoryResponse>> UpdateCategoryAsync(Guid userId, Guid categoryId, CreateCategoryRequest model)
        {
            var serviceResponse = new ServiceResponse<GetCategoryResponse>();

            if (model == null || string.IsNullOrEmpty(model.Name))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NAME_IS_REQUIRED.ToString()));
                return serviceResponse;
            }

            _tenantUow.BeginTransaction();

            try
            {
                var category = await _tenantUow.GetRepository<Category>()
                    .Table(false)
                    .FirstOrDefaultAsync(c => c.Id == categoryId && !c.IsDeleted);
                if (category == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var oldSequence = category.DisplayOrder;
                var newSequence = model.DisplayOrder;
                var categoriesToUpdate = new List<Category>();

                if (oldSequence < newSequence)
                {
                    categoriesToUpdate = await _tenantUow.GetRepository<Category>()
                        .Table(false)
                        .Where(e => e.DisplayOrder > oldSequence && e.DisplayOrder <= newSequence && e.Id != category.Id)
                        .ToListAsync();
                }
                else if (oldSequence > newSequence)
                {
                    categoriesToUpdate = await _tenantUow.GetRepository<Category>()
                        .Table(false)
                        .Where(e => e.DisplayOrder < oldSequence && e.DisplayOrder >= newSequence && e.Id != category.Id)
                        .ToListAsync();
                }

                foreach (var cat in categoriesToUpdate)
                {
                    if (oldSequence < newSequence)
                    {
                        cat.DisplayOrder -= 1;
                    }
                    else if (oldSequence > newSequence)
                    {
                        cat.DisplayOrder += 1;
                    }
                    await _tenantUow.GetRepository<Category>().UpdateAsync(cat);
                }

                _mapper.Map(model, category);

                await _tenantUow.GetRepository<Category>().UpdateAsync(category);

                await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                {
                    TenantModuleType = TenantModuleType.Inventory,
                    TenantAction = TenantAuditAction.Update,
                    Description = $"Category '{model.Name}' updated successfully.",
                    CreatedBy = userId,
                    ModuleId = category.Id.ToString(),
                    SubModule = TenantSubModule.Category
                });

                _tenantUow.CommitTransaction();

                serviceResponse.Data = _mapper.Map<GetCategoryResponse>(category);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<byte[]>> ExportCategoryAsync(GetCategoriesRequest model)
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            var categoryQuery = _tenantUow.GetRepository<Category>().Table(true);

            if (!string.IsNullOrEmpty(model.Keywords))
            {
                categoryQuery = categoryQuery.Where(i => i.Name.ToLower().Contains(model.Keywords.Trim().ToLower()));
            }

            if (!string.IsNullOrEmpty(model.OrderBy))
            {
                categoryQuery = categoryQuery.SmartOrderBy(model.OrderBy, model.IsOrderByDesc);
            } else
            {
                categoryQuery = categoryQuery.OrderByDescending(c => c.DisplayOrder);

            }

            var categories = await categoryQuery.ToListAsync();

            if (categories == null || !categories.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CATEGORY_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var exportModels = _mapper.Map<List<ExportCategoryModel>>(categories);

            var excelData = ConstructExcel(exportModels);
            serviceResponse.Data = excelData;

            return serviceResponse;
        }

        private DataTable ConstructDataTable(List<ExportCategoryModel> items)
        {
            var dataTable = new DataTable();
            dataTable.Columns.Add("No.", typeof(int));
            dataTable.Columns.Add("Category Name");
            dataTable.Columns.Add("Display Order");
            dataTable.Columns.Add("Category Created Date", typeof(DateTime));
            dataTable.Columns.Add("Category Modified Date", typeof(DateTime));

            for (int i = 0; i < items.Count(); i++)
            {
                var item = items[i];

                var columns = new List<object>
                {
                    i + 1,
                    item.Name,
                    item.DisplayOrder,
                    item.CreatedAt,
                    (item.ModifiedAt != null && item.ModifiedAt.HasValue) ? item.ModifiedAt.Value : (DateTime?)null
                };

                dataTable.Rows.Add(columns.ToArray());
            }

            return dataTable;
        }

        private byte[] ConstructExcel(List<ExportCategoryModel> category)
        {
            var dataTable = ConstructDataTable(category);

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
                xlTable.Column(4).Style.DateFormat.SetFormat("dd/mm/yyyy");
                xlTable.Column(5).Style.DateFormat.SetFormat("dd/mm/yyyy");

                ws.Columns().AdjustToContents();

                using (var ms = new MemoryStream())
                {
                    xLWorkbook.SaveAs(ms);
                    return ms.ToArray();
                }
            }
        }

        public async Task<ServiceResponse<BatchUploadCategoryResponse>> BatchUploadCategoriesAsync(Guid userId, BatchUploadCategoryRequest model)
        {
            var serviceResponse = new ServiceResponse<BatchUploadCategoryResponse>();
            var response = new BatchUploadCategoryResponse();

            const int MaxRows = 1000;
            const int MaxCategoryNameLength = 2000;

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

                // Validate header
                var headerRow = worksheet.Row(1);
                if (headerRow.Cell(1).GetString() != "Category Name (Mandatory)")
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Expected header 'Category Name (Mandatory)' in column A"));
                    return serviceResponse;
                }

                if (headerRow.Cell(2).GetString() != "Display Order (Mandatory)")
                {
                    serviceResponse.AddError(_errorMessages.BadRequest("Expected header 'Display Order (Mandatory)' in column A"));
                    return serviceResponse;
                }

                var rowCount = worksheet.RowsUsed().Count() - 1; // Exclude header
                response.TotalRows = rowCount;

                if (rowCount > MaxRows)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest($"Maximum {MaxRows} rows allowed. File contains {rowCount} rows."));
                    return serviceResponse;
                }

                // Get existing categories for duplicate check
                var existingCategories = await _tenantUow.GetRepository<Category>()
                    .Table(true)
                    .Select(c => c.Name.ToLower())
                    .ToListAsync();

                var categoriesToCreate = new List<Category>();
                var categoriesToEdit = new List<Category>();
                int rowNumber = 2;

                foreach (var row in worksheet.RowsUsed().Skip(2)) // Skip header and instruction row
                {
                    var categoryName = row.Cell(1).GetString().Trim();
                    var displayOrder = row.Cell(2).GetString().Trim();

                    bool shouldSkip = false;
                    bool hasError = false;
                    bool shouldEdit = false;

                    // Validate category name
                    if (string.IsNullOrWhiteSpace(categoryName))
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Category Name",
                            Message = "Category name is required"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    else if (categoryName.Length > MaxCategoryNameLength)
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Category Name",
                            Message = $"Category name exceeds {MaxCategoryNameLength} characters"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    else if (existingCategories.Contains(categoryName.ToLower()))
                    {
                        shouldEdit= true;
                    }
                    else if (categoriesToCreate.Any(c => c.Name.Equals(categoryName, StringComparison.OrdinalIgnoreCase)))
                    {
                        // Duplicate in current batch
                        response.Skipped.Add(new BatchUploadSkippedItem
                        {
                            Row = rowNumber,
                            Name = categoryName,
                            Reason = "Duplicate category in upload file"
                        });
                        response.SkippedCount++;
                        shouldSkip = true;
                    }

                    // Validate display order
                    if (string.IsNullOrWhiteSpace(displayOrder) || displayOrder == "0")
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Display Order",
                            Message = "Display order cannot be empty or zero"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    else if (categoriesToCreate.Any(c => c.DisplayOrder.ToString().Equals(displayOrder, StringComparison.OrdinalIgnoreCase)))
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Display Order",
                            Message = "Duplicate display order in upload file"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    else if (!int.TryParse(displayOrder, out int displayOrderInt))
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Display Order",
                            Message = "Display order must be a valid integer"
                        });
                    }
                    else if (displayOrderInt <= 0)
                    {
                        response.Errors.Add(new BatchUploadError
                        {
                            Row = rowNumber,
                            Field = "Display Order",
                            Message = "Display order must be a positive integer"
                        });
                        response.ErrorCount++;
                        hasError = true;
                    }
                    

                    if (!hasError && !shouldSkip && !shouldEdit)
                    {
                        categoriesToCreate.Add(new Category
                        {
                            Name = categoryName,
                            DisplayOrder = int.Parse(displayOrder),
                            CreatedAt = DateTime.UtcNow
                        });
                    } 
                    else if (!hasError && !shouldSkip && shouldEdit)
                    {
                        categoriesToEdit.Add(new Category
                        {
                            Name = categoryName,
                            DisplayOrder = int.Parse(displayOrder),
                            ModifiedAt = DateTime.UtcNow
                        });
                    }

                    rowNumber++;
                }

                try
                {
                    _tenantUow.BeginTransaction();

                    // Insert new categories
                    if (categoriesToCreate.Any())
                    {
                        await _tenantUow.GetRepository<Category>().InsertAsync(categoriesToCreate);
                        response.SuccessCount = categoriesToCreate.Count;

                        await _tenantLogService.Log(new TenantLog.Models.CreateTenantLogRequest
                        {
                            TenantModuleType = TenantModuleType.Inventory,
                            TenantAction = TenantAuditAction.Create,
                            Description = $"Batch upload: {response.SuccessCount} categories created successfully.",
                            CreatedBy = userId,
                            ModuleId = new Guid().ToString(),
                            SubModule = TenantSubModule.Category
                        });
                    }

                    // Update existing categories
                    if (categoriesToEdit.Any())
                    {
                        foreach (var cat in categoriesToEdit)
                        {
                            var existingCategory = await _tenantUow.GetRepository<Category>()
                                .Table(false)
                                .FirstOrDefaultAsync(c => c.Name.ToLower() == cat.Name.ToLower() && !c.IsDeleted);
                            if (existingCategory != null)
                            {
                                existingCategory.DisplayOrder = cat.DisplayOrder;
                                existingCategory.ModifiedAt = DateTime.UtcNow;
                                await _tenantUow.GetRepository<Category>().UpdateAsync(existingCategory);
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

        public async Task<ServiceResponse<byte[]>> DownloadCategoryTemplateAsync()
        {
            var serviceResponse = new ServiceResponse<byte[]>();

            try
            {
                using var workbook = new XLWorkbook();
                var worksheet = workbook.Worksheets.Add("Categories");

                // Add header
                worksheet.Cell(1, 1).Value = "Category Name (Mandatory)";
                worksheet.Cell(1, 1).Style.Font.Bold = true;
                worksheet.Cell(1, 1).Style.Fill.BackgroundColor = XLColor.LightGray;

                worksheet.Cell(1, 2).Value = "Display Order (Mandatory)";
                worksheet.Cell(1, 2).Style.Font.Bold = true;
                worksheet.Cell(1, 2).Style.Fill.BackgroundColor = XLColor.LightGray;

                worksheet.Cell(2, 1).Value = "If category name is found in the system, it will update the category. If it's not found, it will insert a new category.";
                worksheet.Cell(2, 1).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 1).Style.Font.FontSize = 9;
                worksheet.Cell(2, 1).Style.Alignment.WrapText = true;

                worksheet.Cell(2, 2).Value = "Enter display order, make sure the there is no duplicate order";
                worksheet.Cell(2, 2).Style.Fill.BackgroundColor = XLColor.FromArgb(255, 242, 204);
                worksheet.Cell(2, 2).Style.Font.FontSize = 9;
                worksheet.Cell(2, 2).Style.Alignment.WrapText = true;

                // Add example rows
                worksheet.Cell(3, 1).Value = "Building Materials";
                worksheet.Cell(4, 1).Value = "Tools & Equipment";
                worksheet.Cell(5, 1).Value = "Safety Gear";

                worksheet.Cell(3, 2).Value = 1;
                worksheet.Cell(4, 2).Value = 2;
                worksheet.Cell(5, 2).Value = 3;

                // Auto-fit columns
                worksheet.Columns().AdjustToContents();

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
    }
}
