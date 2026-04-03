using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantMigrations
{
    /// <inheritdoc />
    public partial class ProjectPaymentTermStageAddStatusField : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "ProjectPaymentTermStage",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTermStage_Status",
                table: "ProjectPaymentTermStage",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ProjectPaymentTermStage_Status",
                table: "ProjectPaymentTermStage");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "ProjectPaymentTermStage");
        }
    }
}
