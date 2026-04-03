using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateIsPinProject : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsPinned",
                table: "Project");

            migrationBuilder.AddColumn<bool>(
                name: "IsPinned",
                table: "ProjectHandler",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsPinned",
                table: "ProjectHandler");

            migrationBuilder.AddColumn<bool>(
                name: "IsPinned",
                table: "Project",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }
    }
}
