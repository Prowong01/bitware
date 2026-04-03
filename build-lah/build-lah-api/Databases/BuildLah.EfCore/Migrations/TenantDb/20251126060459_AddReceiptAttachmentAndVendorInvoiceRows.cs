using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddReceiptAttachmentAndVendorInvoiceRows : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "TaxAmount",
                table: "VendorInvoices",
                newName: "TotalTax");

            migrationBuilder.RenameColumn(
                name: "Amount",
                table: "VendorInvoices",
                newName: "SubTotal");

            migrationBuilder.RenameColumn(
                name: "Amount",
                table: "ClientInvoice",
                newName: "InvoiceAmount");

            migrationBuilder.AddColumn<Guid>(
                name: "ReceiptAttachmentId",
                table: "VendorPayments",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountAmount",
                table: "VendorInvoices",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountPercentage",
                table: "VendorInvoices",
                type: "decimal(5,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "ScopeOfWorks",
                table: "VendorInvoices",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<Guid>(
                name: "ReceiptAttachmentId",
                table: "ClientPayment",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "VendorInvoiceRows",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VendorInvoiceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RowNumber = table.Column<int>(type: "int", nullable: false),
                    ItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ItemDescription = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Unit = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Rate = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    TaxPercentage = table.Column<decimal>(type: "decimal(5,2)", nullable: false, defaultValue: 0m),
                    TaxAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false, defaultValue: 0m),
                    SubTotal = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VendorInvoiceRows", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VendorInvoiceRows_Item_ItemId",
                        column: x => x.ItemId,
                        principalTable: "Item",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_VendorInvoiceRows_VendorInvoices_VendorInvoiceId",
                        column: x => x.VendorInvoiceId,
                        principalTable: "VendorInvoices",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoiceRows_ItemId",
                table: "VendorInvoiceRows",
                column: "ItemId");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoiceRows_VendorInvoiceId",
                table: "VendorInvoiceRows",
                column: "VendorInvoiceId");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoiceRows_VendorInvoiceId_RowNumber",
                table: "VendorInvoiceRows",
                columns: new[] { "VendorInvoiceId", "RowNumber" });

            migrationBuilder.AddForeignKey(
                name: "FK_Project_TenantUser_AssignedUserId",
                table: "Project",
                column: "AssignedUserId",
                principalTable: "TenantUser",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Project_TenantUser_AssignedUserId",
                table: "Project");

            migrationBuilder.DropTable(
                name: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "ReceiptAttachmentId",
                table: "VendorPayments");

            migrationBuilder.DropColumn(
                name: "DiscountAmount",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "DiscountPercentage",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "ScopeOfWorks",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "ReceiptAttachmentId",
                table: "ClientPayment");

            migrationBuilder.RenameColumn(
                name: "TotalTax",
                table: "VendorInvoices",
                newName: "TaxAmount");

            migrationBuilder.RenameColumn(
                name: "SubTotal",
                table: "VendorInvoices",
                newName: "Amount");

            migrationBuilder.RenameColumn(
                name: "InvoiceAmount",
                table: "ClientInvoice",
                newName: "Amount");
        }
    }
}
