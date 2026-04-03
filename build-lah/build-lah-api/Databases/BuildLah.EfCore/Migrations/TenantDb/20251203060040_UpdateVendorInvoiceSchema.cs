using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateVendorInvoiceSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VendorInvoiceRows_Item_ItemId",
                table: "VendorInvoiceRows");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoices_InternalReferenceNumber",
                table: "VendorInvoices");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoices_VendorInvoiceNumber",
                table: "VendorInvoices");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoiceRows_ItemId",
                table: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "InternalReferenceNumber",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "ReceivedDate",
                table: "VendorInvoices");

            migrationBuilder.DropColumn(
                name: "ItemId",
                table: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "Remarks",
                table: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "Unit",
                table: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "BankAccountNumberReceivedIn",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "BankReceivedIn",
                table: "ClientPayment");

            migrationBuilder.RenameColumn(
                name: "ScopeOfWorks",
                table: "VendorInvoices",
                newName: "Remarks");

            migrationBuilder.RenameColumn(
                name: "ReceivedBy",
                table: "VendorInvoices",
                newName: "AttachmentId");

            migrationBuilder.RenameColumn(
                name: "InvoiceDate",
                table: "VendorInvoices",
                newName: "DateInvoiced");

            migrationBuilder.AlterColumn<int>(
                name: "Quantity",
                table: "VendorInvoiceRows",
                type: "int",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AddColumn<string>(
                name: "ItemName",
                table: "VendorInvoiceRows",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<Guid>(
                name: "VendorSupplierId",
                table: "VendorInvoiceRows",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "DepositTo",
                table: "ClientPayment",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "TaxDeducted",
                table: "ClientPayment",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoices_AttachmentId",
                table: "VendorInvoices",
                column: "AttachmentId");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoices_VendorInvoiceNumber",
                table: "VendorInvoices",
                column: "VendorInvoiceNumber",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoiceRows_VendorSupplierId",
                table: "VendorInvoiceRows",
                column: "VendorSupplierId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_DepositTo",
                table: "ClientPayment",
                column: "DepositTo");

            migrationBuilder.AddForeignKey(
                name: "FK_ClientPayment_CompanyBankDetails_DepositTo",
                table: "ClientPayment",
                column: "DepositTo",
                principalTable: "CompanyBankDetails",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_VendorInvoiceRows_VendorSupplier_VendorSupplierId",
                table: "VendorInvoiceRows",
                column: "VendorSupplierId",
                principalTable: "VendorSupplier",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_VendorInvoices_Attachment_AttachmentId",
                table: "VendorInvoices",
                column: "AttachmentId",
                principalTable: "Attachment",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientPayment_CompanyBankDetails_DepositTo",
                table: "ClientPayment");

            migrationBuilder.DropForeignKey(
                name: "FK_VendorInvoiceRows_VendorSupplier_VendorSupplierId",
                table: "VendorInvoiceRows");

            migrationBuilder.DropForeignKey(
                name: "FK_VendorInvoices_Attachment_AttachmentId",
                table: "VendorInvoices");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoices_AttachmentId",
                table: "VendorInvoices");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoices_VendorInvoiceNumber",
                table: "VendorInvoices");

            migrationBuilder.DropIndex(
                name: "IX_VendorInvoiceRows_VendorSupplierId",
                table: "VendorInvoiceRows");

            migrationBuilder.DropIndex(
                name: "IX_ClientPayment_DepositTo",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "ItemName",
                table: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "VendorSupplierId",
                table: "VendorInvoiceRows");

            migrationBuilder.DropColumn(
                name: "DepositTo",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "TaxDeducted",
                table: "ClientPayment");

            migrationBuilder.RenameColumn(
                name: "Remarks",
                table: "VendorInvoices",
                newName: "ScopeOfWorks");

            migrationBuilder.RenameColumn(
                name: "DateInvoiced",
                table: "VendorInvoices",
                newName: "InvoiceDate");

            migrationBuilder.RenameColumn(
                name: "AttachmentId",
                table: "VendorInvoices",
                newName: "ReceivedBy");

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "VendorInvoices",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "InternalReferenceNumber",
                table: "VendorInvoices",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "VendorInvoices",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "ReceivedDate",
                table: "VendorInvoices",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "Quantity",
                table: "VendorInvoiceRows",
                type: "decimal(18,2)",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<Guid>(
                name: "ItemId",
                table: "VendorInvoiceRows",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Remarks",
                table: "VendorInvoiceRows",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Unit",
                table: "VendorInvoiceRows",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "BankAccountNumberReceivedIn",
                table: "ClientPayment",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "BankReceivedIn",
                table: "ClientPayment",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoices_InternalReferenceNumber",
                table: "VendorInvoices",
                column: "InternalReferenceNumber",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoices_VendorInvoiceNumber",
                table: "VendorInvoices",
                column: "VendorInvoiceNumber",
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_VendorInvoiceRows_ItemId",
                table: "VendorInvoiceRows",
                column: "ItemId");

            migrationBuilder.AddForeignKey(
                name: "FK_VendorInvoiceRows_Item_ItemId",
                table: "VendorInvoiceRows",
                column: "ItemId",
                principalTable: "Item",
                principalColumn: "Id");
        }
    }
}
