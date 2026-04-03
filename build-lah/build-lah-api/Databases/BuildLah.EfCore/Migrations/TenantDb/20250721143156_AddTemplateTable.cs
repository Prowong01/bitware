using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddTemplateTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProjectQuotationTemplate",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TemplateName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    TemplateContent = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectQuotationTemplate", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectQuotationTemplate_CreatedAt",
                table: "ProjectQuotationTemplate",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectQuotationTemplate_IsDeleted",
                table: "ProjectQuotationTemplate",
                column: "IsDeleted");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectQuotationTemplate_TemplateName_IsDeleted",
                table: "ProjectQuotationTemplate",
                columns: new[] { "TemplateName", "IsDeleted" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectQuotationTemplate");
        }
    }
}
