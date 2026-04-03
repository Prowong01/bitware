using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations
{
    /// <inheritdoc />
    public partial class RenameAdminLogTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "SubModule",
                table: "AdminLog",
                newName: "AdminSubModule");

            migrationBuilder.RenameColumn(
                name: "ModuleType",
                table: "AdminLog",
                newName: "AdminModuleType");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "AdminSubModule",
                table: "AdminLog",
                newName: "SubModule");

            migrationBuilder.RenameColumn(
                name: "AdminModuleType",
                table: "AdminLog",
                newName: "ModuleType");
        }
    }
}
