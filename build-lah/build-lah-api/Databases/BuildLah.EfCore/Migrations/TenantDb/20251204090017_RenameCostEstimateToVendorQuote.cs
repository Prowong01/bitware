using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class RenameCostEstimateToVendorQuote : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "EstimatedCost",
                table: "ProjectCategoryCostEstimates",
                newName: "VendorQuoteReceived");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "VendorQuoteReceived",
                table: "ProjectCategoryCostEstimates",
                newName: "EstimatedCost");
        }
    }
}
