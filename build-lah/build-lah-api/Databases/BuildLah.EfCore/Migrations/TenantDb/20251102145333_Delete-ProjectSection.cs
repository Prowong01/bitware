using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class DeleteProjectSection : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectRow_ProjectSection_SectionId",
                table: "ProjectRow");

            migrationBuilder.DropTable(
                name: "ProjectSection");

            migrationBuilder.DropIndex(
                name: "IX_ProjectRow_SectionId",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "SectionId",
                table: "ProjectRow");

            migrationBuilder.AddColumn<bool>(
                name: "ShowDiscountColumn",
                table: "ProjectVariance",
                type: "bit",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShowTaxColumn",
                table: "ProjectVariance",
                type: "bit",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CategoryId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Index",
                table: "ProjectRow",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<Guid>(
                name: "ProjectQuotationId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ProjectVarianceId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShowDiscountColumn",
                table: "ProjectQuotation",
                type: "bit",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShowTaxColumn",
                table: "ProjectQuotation",
                type: "bit",
                nullable: false,
                defaultValue: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_CategoryId",
                table: "ProjectRow",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_Index",
                table: "ProjectRow",
                column: "Index");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_ProjectQuotationId",
                table: "ProjectRow",
                column: "ProjectQuotationId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_ProjectVarianceId",
                table: "ProjectRow",
                column: "ProjectVarianceId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectRow_ProjectQuotation_ProjectQuotationId",
                table: "ProjectRow",
                column: "ProjectQuotationId",
                principalTable: "ProjectQuotation",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectRow_ProjectVariance_ProjectVarianceId",
                table: "ProjectRow",
                column: "ProjectVarianceId",
                principalTable: "ProjectVariance",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectRow_ProjectQuotation_ProjectQuotationId",
                table: "ProjectRow");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectRow_ProjectVariance_ProjectVarianceId",
                table: "ProjectRow");

            migrationBuilder.DropIndex(
                name: "IX_ProjectRow_CategoryId",
                table: "ProjectRow");

            migrationBuilder.DropIndex(
                name: "IX_ProjectRow_Index",
                table: "ProjectRow");

            migrationBuilder.DropIndex(
                name: "IX_ProjectRow_ProjectQuotationId",
                table: "ProjectRow");

            migrationBuilder.DropIndex(
                name: "IX_ProjectRow_ProjectVarianceId",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "ShowDiscountColumn",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "ShowTaxColumn",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "Index",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "ProjectQuotationId",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "ProjectVarianceId",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "ShowDiscountColumn",
                table: "ProjectQuotation");

            migrationBuilder.DropColumn(
                name: "ShowTaxColumn",
                table: "ProjectQuotation");

            migrationBuilder.AddColumn<Guid>(
                name: "SectionId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateTable(
                name: "ProjectSection",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectQuotationId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ProjectVarianceId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    TotalAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectSection", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectSection_ProjectQuotation_ProjectQuotationId",
                        column: x => x.ProjectQuotationId,
                        principalTable: "ProjectQuotation",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectSection_ProjectVariance_ProjectVarianceId",
                        column: x => x.ProjectVarianceId,
                        principalTable: "ProjectVariance",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRow_SectionId",
                table: "ProjectRow",
                column: "SectionId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectSection_CategoryId",
                table: "ProjectSection",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectSection_ProjectQuotationId",
                table: "ProjectSection",
                column: "ProjectQuotationId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectSection_ProjectVarianceId",
                table: "ProjectSection",
                column: "ProjectVarianceId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectRow_ProjectSection_SectionId",
                table: "ProjectRow",
                column: "SectionId",
                principalTable: "ProjectSection",
                principalColumn: "Id");
        }
    }
}
