using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddNavigationPropertyForQuotation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_ProjectSection_ProjectQuotationId",
                table: "ProjectSection",
                column: "ProjectQuotationId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectRow_ProjectSection_SectionId",
                table: "ProjectRow",
                column: "SectionId",
                principalTable: "ProjectSection",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectSection_ProjectQuotation_ProjectQuotationId",
                table: "ProjectSection",
                column: "ProjectQuotationId",
                principalTable: "ProjectQuotation",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectSection_ProjectVariance_ProjectVarianceId",
                table: "ProjectSection",
                column: "ProjectVarianceId",
                principalTable: "ProjectVariance",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectRow_ProjectSection_SectionId",
                table: "ProjectRow");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectSection_ProjectQuotation_ProjectQuotationId",
                table: "ProjectSection");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectSection_ProjectVariance_ProjectVarianceId",
                table: "ProjectSection");

            migrationBuilder.DropIndex(
                name: "IX_ProjectSection_ProjectQuotationId",
                table: "ProjectSection");
        }
    }
}
