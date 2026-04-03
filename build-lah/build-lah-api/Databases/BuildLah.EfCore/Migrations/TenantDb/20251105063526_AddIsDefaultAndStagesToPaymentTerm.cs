using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddIsDefaultAndStagesToPaymentTerm : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StageCount",
                table: "PaymentTerm");

            migrationBuilder.AddColumn<bool>(
                name: "IsDefault",
                table: "PaymentTerm",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Stages",
                table: "PaymentTerm",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTerm_IsDefault",
                table: "PaymentTerm",
                column: "IsDefault");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_PaymentTerm_IsDefault",
                table: "PaymentTerm");

            migrationBuilder.DropColumn(
                name: "IsDefault",
                table: "PaymentTerm");

            migrationBuilder.DropColumn(
                name: "Stages",
                table: "PaymentTerm");

            migrationBuilder.AddColumn<int>(
                name: "StageCount",
                table: "PaymentTerm",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }
    }
}
