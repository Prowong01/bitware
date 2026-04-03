using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateProjectDomains : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectVariance_PaymentTerm_PaymentTermId",
                table: "ProjectVariance");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectVariance_Project_ProjectId",
                table: "ProjectVariance");

            migrationBuilder.DropTable(
                name: "ProjectLog");

            migrationBuilder.DropTable(
                name: "ProjectVarianceItem");

            migrationBuilder.DropIndex(
                name: "IX_ProjectVariance_PaymentTermId",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "PaymentTermId",
                table: "ProjectVariance");

            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "ProjectVariance",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OrderCode",
                table: "ProjectVariance",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "OrderNo",
                table: "ProjectVariance",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AlterColumn<string>(
                name: "PublicUrl",
                table: "Project",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "PropertyName",
                table: "Project",
                type: "nvarchar(255)",
                maxLength: 255,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "Project",
                type: "nvarchar(255)",
                maxLength: 255,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Location",
                table: "Project",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddColumn<decimal>(
                name: "Amount",
                table: "Project",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "Project",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "LeadId",
                table: "Project",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "PaymentTermId",
                table: "Project",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<DateTime>(
                name: "StartedAt",
                table: "Project",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "Project",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "PaymentTerm",
                type: "nvarchar(255)",
                maxLength: 255,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<bool>(
                name: "IsDeleted",
                table: "PaymentTerm",
                type: "bit",
                nullable: false,
                defaultValue: false,
                oldClrType: typeof(bool),
                oldType: "bit");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "PaymentTerm",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateTable(
                name: "ProjectQuotation",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RevisionNo = table.Column<int>(type: "int", nullable: false),
                    RevisionCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    IsConfirmed = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectQuotation", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ProjectRow",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SectionId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ParentRowId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IsSubHeading = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Quantity = table.Column<int>(type: "int", nullable: false),
                    Unit = table.Column<int>(type: "int", nullable: false),
                    CostPerUnit = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DiscountUnit = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DiscountPercentage = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    Rate = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    TaxPercentage = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectRow", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ProjectSection",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectVarianceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TotalAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectSection", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectVariance_CreatedAt",
                table: "ProjectVariance",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectVariance_OrderCode",
                table: "ProjectVariance",
                column: "OrderCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Project_CreatedAt",
                table: "Project",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Project_LeadId",
                table: "Project",
                column: "LeadId");

            migrationBuilder.CreateIndex(
                name: "IX_Project_PaymentTermId",
                table: "Project",
                column: "PaymentTermId");

            migrationBuilder.CreateIndex(
                name: "IX_Project_Status",
                table: "Project",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTerm_CreatedAt",
                table: "PaymentTerm",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTerm_IsDeleted",
                table: "PaymentTerm",
                column: "IsDeleted");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTerm_Name",
                table: "PaymentTerm",
                column: "Name");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectQuotation_ProjectId",
                table: "ProjectQuotation",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectQuotation_ProjectId_IsConfirmed",
                table: "ProjectQuotation",
                columns: new[] { "ProjectId", "IsConfirmed" },
                filter: "[IsConfirmed] = 1");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectQuotation_RevisionCode",
                table: "ProjectQuotation",
                column: "RevisionCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_IsSubHeading",
                table: "ProjectRow",
                column: "IsSubHeading");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_ParentRowId",
                table: "ProjectRow",
                column: "ParentRowId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_SectionId",
                table: "ProjectRow",
                column: "SectionId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectSection_CategoryId",
                table: "ProjectSection",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectSection_ProjectVarianceId",
                table: "ProjectSection",
                column: "ProjectVarianceId");

            migrationBuilder.AddForeignKey(
                name: "FK_Project_PaymentTerm_PaymentTermId",
                table: "Project",
                column: "PaymentTermId",
                principalTable: "PaymentTerm",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Project_PaymentTerm_PaymentTermId",
                table: "Project");

            migrationBuilder.DropTable(
                name: "ProjectQuotation");

            migrationBuilder.DropTable(
                name: "ProjectRow");

            migrationBuilder.DropTable(
                name: "ProjectSection");

            migrationBuilder.DropIndex(
                name: "IX_ProjectVariance_CreatedAt",
                table: "ProjectVariance");

            migrationBuilder.DropIndex(
                name: "IX_ProjectVariance_OrderCode",
                table: "ProjectVariance");

            migrationBuilder.DropIndex(
                name: "IX_Project_CreatedAt",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_Project_LeadId",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_Project_PaymentTermId",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_Project_Status",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_PaymentTerm_CreatedAt",
                table: "PaymentTerm");

            migrationBuilder.DropIndex(
                name: "IX_PaymentTerm_IsDeleted",
                table: "PaymentTerm");

            migrationBuilder.DropIndex(
                name: "IX_PaymentTerm_Name",
                table: "PaymentTerm");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "OrderCode",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "OrderNo",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "Amount",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "LeadId",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "PaymentTermId",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "StartedAt",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Project");

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "ProjectVariance",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "ProjectVariance",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<Guid>(
                name: "PaymentTermId",
                table: "ProjectVariance",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AlterColumn<string>(
                name: "PublicUrl",
                table: "Project",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000);

            migrationBuilder.AlterColumn<string>(
                name: "PropertyName",
                table: "Project",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(255)",
                oldMaxLength: 255);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "Project",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(255)",
                oldMaxLength: 255);

            migrationBuilder.AlterColumn<string>(
                name: "Location",
                table: "Project",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(500)",
                oldMaxLength: 500);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "PaymentTerm",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(255)",
                oldMaxLength: 255);

            migrationBuilder.AlterColumn<bool>(
                name: "IsDeleted",
                table: "PaymentTerm",
                type: "bit",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "bit",
                oldDefaultValue: false);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "PaymentTerm",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000);

            migrationBuilder.CreateTable(
                name: "ProjectLog",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    Message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectLog", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectLog_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectVarianceItem",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CurrentPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CurrentUnit = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ProjectVarianceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectVarianceItem", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectVarianceItem_Item_ItemId",
                        column: x => x.ItemId,
                        principalTable: "Item",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectVarianceItem_ProjectVariance_ProjectVarianceId",
                        column: x => x.ProjectVarianceId,
                        principalTable: "ProjectVariance",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectVariance_PaymentTermId",
                table: "ProjectVariance",
                column: "PaymentTermId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectLog_ProjectId",
                table: "ProjectLog",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectVarianceItem_ItemId",
                table: "ProjectVarianceItem",
                column: "ItemId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectVarianceItem_ProjectVarianceId",
                table: "ProjectVarianceItem",
                column: "ProjectVarianceId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectVariance_PaymentTerm_PaymentTermId",
                table: "ProjectVariance",
                column: "PaymentTermId",
                principalTable: "PaymentTerm",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectVariance_Project_ProjectId",
                table: "ProjectVariance",
                column: "ProjectId",
                principalTable: "Project",
                principalColumn: "Id");
        }
    }
}
