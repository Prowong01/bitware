using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class RemoveRedundantClientInvoiceFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Milestone",
                table: "ClientInvoice");

            migrationBuilder.DropColumn(
                name: "Percentage",
                table: "ClientInvoice");

            migrationBuilder.DropColumn(
                name: "StageNumber",
                table: "ClientInvoice");

            migrationBuilder.RenameColumn(
                name: "PaidAmount",
                table: "ClientInvoice",
                newName: "AmountReceived");

            migrationBuilder.RenameColumn(
                name: "InvoiceAmount",
                table: "ClientInvoice",
                newName: "AmountInvoiced");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "AmountReceived",
                table: "ClientInvoice",
                newName: "PaidAmount");

            migrationBuilder.RenameColumn(
                name: "AmountInvoiced",
                table: "ClientInvoice",
                newName: "InvoiceAmount");

            migrationBuilder.AddColumn<string>(
                name: "Milestone",
                table: "ClientInvoice",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<decimal>(
                name: "Percentage",
                table: "ClientInvoice",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "StageNumber",
                table: "ClientInvoice",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }
    }
}
