using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddItemFieldsAndNewUnits : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "ComplimentaryGift",
                table: "Item",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "RateChangeable",
                table: "Item",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "Tax",
                table: "Item",
                type: "bit",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ComplimentaryGift",
                table: "Item");

            migrationBuilder.DropColumn(
                name: "RateChangeable",
                table: "Item");

            migrationBuilder.DropColumn(
                name: "Tax",
                table: "Item");
        }
    }
}
