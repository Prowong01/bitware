using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class ChangeActivityTypeToActivityName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_ActivityType",
                table: "LeadActivity");

            migrationBuilder.DropColumn(
                name: "ActivityType",
                table: "LeadActivity");

            migrationBuilder.AddColumn<string>(
                name: "ActivityName",
                table: "LeadActivity",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_ActivityName",
                table: "LeadActivity",
                column: "ActivityName");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_LeadActivity_ActivityName",
                table: "LeadActivity");

            migrationBuilder.DropColumn(
                name: "ActivityName",
                table: "LeadActivity");

            migrationBuilder.AddColumn<int>(
                name: "ActivityType",
                table: "LeadActivity",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivity_ActivityType",
                table: "LeadActivity",
                column: "ActivityType");
        }
    }
}
