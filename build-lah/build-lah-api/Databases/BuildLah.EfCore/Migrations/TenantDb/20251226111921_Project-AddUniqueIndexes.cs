using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantMigrations
{
    /// <inheritdoc />
    public partial class ProjectAddUniqueIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_Project_ProjectCode_Unique",
                table: "Project",
                column: "ProjectCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Project_ProjectNumber_Unique",
                table: "Project",
                column: "ProjectNumber",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Project_ProjectCode_Unique",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_Project_ProjectNumber_Unique",
                table: "Project");
        }
    }
}
