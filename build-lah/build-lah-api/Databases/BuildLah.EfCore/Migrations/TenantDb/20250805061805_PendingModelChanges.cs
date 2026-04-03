using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class PendingModelChanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_ActivityType",
                table: "LeadActivity",
                column: "ActivityType");

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_CreatedAt",
                table: "LeadActivity",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_FollowUpDate",
                table: "LeadActivity",
                column: "FollowUpDate");

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_LeadIdFollowUpDate",
                table: "LeadActivity",
                columns: new[] { "LeadId", "FollowUpDate" });

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_Status",
                table: "LeadActivity",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Lead_BudgetStatus",
                table: "Lead",
                columns: new[] { "Budget", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_Lead_CreatedAt",
                table: "Lead",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Lead_PropertyType",
                table: "Lead",
                column: "PropertyType");

            migrationBuilder.CreateIndex(
                name: "IX_Lead_Source",
                table: "Lead",
                column: "Source");

            migrationBuilder.CreateIndex(
                name: "IX_Lead_Status",
                table: "Lead",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Lead_StatusSourcePropertyType",
                table: "Lead",
                columns: new[] { "Status", "Source", "PropertyType" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_ActivityType",
                table: "LeadActivity");

            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_CreatedAt",
                table: "LeadActivity");

            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_FollowUpDate",
                table: "LeadActivity");

            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_LeadIdFollowUpDate",
                table: "LeadActivity");

            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_Status",
                table: "LeadActivity");

            migrationBuilder.DropIndex(
                name: "IX_Lead_BudgetStatus",
                table: "Lead");

            migrationBuilder.DropIndex(
                name: "IX_Lead_CreatedAt",
                table: "Lead");

            migrationBuilder.DropIndex(
                name: "IX_Lead_PropertyType",
                table: "Lead");

            migrationBuilder.DropIndex(
                name: "IX_Lead_Source",
                table: "Lead");

            migrationBuilder.DropIndex(
                name: "IX_Lead_Status",
                table: "Lead");

            migrationBuilder.DropIndex(
                name: "IX_Lead_StatusSourcePropertyType",
                table: "Lead");
        }
    }
}
