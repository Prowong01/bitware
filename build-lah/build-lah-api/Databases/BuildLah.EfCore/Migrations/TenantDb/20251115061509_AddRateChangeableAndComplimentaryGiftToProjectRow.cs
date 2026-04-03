using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddRateChangeableAndComplimentaryGiftToProjectRow : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "ComplimentaryGift",
                table: "ProjectRow",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "RateChangeable",
                table: "ProjectRow",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ComplimentaryGift",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "RateChangeable",
                table: "ProjectRow");
        }
    }
}
