using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddVoidReasonsAndRemoveProjectPaymentTermId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PaymentTermId",
                table: "Project");

            migrationBuilder.AddColumn<string>(
                name: "VoidReason",
                table: "VendorPayments",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "VoidReason",
                table: "VendorInvoices",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "VoidReason",
                table: "ClientPayment",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "VoidReason",
                table: "VendorPayments");

            migrationBuilder.DropColumn(
                name: "VoidReason",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "VoidReason",
                table: "ClientPayment");

            migrationBuilder.AddColumn<Guid>(
                name: "PaymentTermId",
                table: "Project",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));
        }
    }
}
