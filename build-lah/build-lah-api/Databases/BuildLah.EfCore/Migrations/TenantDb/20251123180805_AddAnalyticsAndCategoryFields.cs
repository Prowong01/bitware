using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddAnalyticsAndCategoryFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "CategoryId",
                table: "VendorInvoices",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "CreditBalance",
                table: "Project",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AddColumn<Guid>(
                name: "AssignedUserId",
                table: "Project",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ProjectCategoryCostEstimates",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    EstimatedCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectCategoryCostEstimates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectCategoryCostEstimates_Category_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Category",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectCategoryCostEstimates_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoices_CategoryId",
                table: "VendorInvoices",
                column: "CategoryId",
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_Project_AssignedUserId",
                table: "Project",
                column: "AssignedUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCategoryCostEstimates_CategoryId",
                table: "ProjectCategoryCostEstimates",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCategoryCostEstimates_ProjectId",
                table: "ProjectCategoryCostEstimates",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCategoryCostEstimates_ProjectId_CategoryId",
                table: "ProjectCategoryCostEstimates",
                columns: new[] { "ProjectId", "CategoryId" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_VendorInvoices_Category_CategoryId",
                table: "VendorInvoices",
                column: "CategoryId",
                principalTable: "Category",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VendorInvoices_Category_CategoryId",
                table: "VendorInvoices");

            migrationBuilder.DropTable(
                name: "ProjectCategoryCostEstimates");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoices_CategoryId",
                table: "VendorInvoices");

            migrationBuilder.DropIndex(
                name: "IX_Project_AssignedUserId",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "AssignedUserId",
                table: "Project");

            migrationBuilder.AlterColumn<decimal>(
                name: "CreditBalance",
                table: "Project",
                type: "decimal(18,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldDefaultValue: 0m);
        }
    }
}
