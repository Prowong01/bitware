using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class RenameNumberColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "VarianceNo",
                table: "ProjectVariance",
                newName: "VarianceNumber");

            migrationBuilder.RenameColumn(
                name: "RevisionNo",
                table: "ProjectQuotation",
                newName: "RevisionNumber");

            migrationBuilder.RenameColumn(
                name: "QuotationNo",
                table: "ProjectQuotation",
                newName: "QuotationNumber");

            migrationBuilder.RenameColumn(
                name: "ProjectNo",
                table: "Project",
                newName: "ProjectNumber");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "VarianceNumber",
                table: "ProjectVariance",
                newName: "VarianceNo");

            migrationBuilder.RenameColumn(
                name: "RevisionNumber",
                table: "ProjectQuotation",
                newName: "RevisionNo");

            migrationBuilder.RenameColumn(
                name: "QuotationNumber",
                table: "ProjectQuotation",
                newName: "QuotationNo");

            migrationBuilder.RenameColumn(
                name: "ProjectNumber",
                table: "Project",
                newName: "ProjectNo");
        }
    }
}
