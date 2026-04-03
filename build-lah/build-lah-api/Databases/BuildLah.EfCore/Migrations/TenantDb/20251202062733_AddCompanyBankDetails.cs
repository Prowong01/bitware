using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddCompanyBankDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "ReferenceNumber",
                table: "ClientPayment",
                newName: "TransactionNumber");

            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "ClientPayment",
                newName: "Remarks");

            migrationBuilder.RenameColumn(
                name: "Amount",
                table: "ClientPayment",
                newName: "AmountReceived");

            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "ClientInvoice",
                newName: "Remarks");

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

            migrationBuilder.AddColumn<string>(
                name: "ContactName",
                table: "ClientPayment",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "VoidReason",
                table: "ClientInvoice",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CompanyBankDetails",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    BankName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    AccountName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    AccountNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    IsDefault = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CompanyBankDetails", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_ReceiptAttachmentId",
                table: "ClientPayment",
                column: "ReceiptAttachmentId");

            migrationBuilder.CreateIndex(
                name: "IX_CompanyBankDetails_CreatedAt",
                table: "CompanyBankDetails",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_CompanyBankDetails_IsDefault",
                table: "CompanyBankDetails",
                column: "IsDefault");

            migrationBuilder.CreateIndex(
                name: "IX_CompanyBankDetails_IsDefault_IsDeleted",
                table: "CompanyBankDetails",
                columns: new[] { "IsDefault", "IsDeleted" });

            migrationBuilder.CreateIndex(
                name: "IX_CompanyBankDetails_IsDeleted",
                table: "CompanyBankDetails",
                column: "IsDeleted");

            migrationBuilder.AddForeignKey(
                name: "FK_ClientPayment_Attachment_ReceiptAttachmentId",
                table: "ClientPayment",
                column: "ReceiptAttachmentId",
                principalTable: "Attachment",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientPayment_Attachment_ReceiptAttachmentId",
                table: "ClientPayment");

            migrationBuilder.DropTable(
                name: "CompanyBankDetails");

            migrationBuilder.DropIndex(
                name: "IX_ClientPayment_ReceiptAttachmentId",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "BankAccountNumberReceivedIn",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "BankReceivedIn",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "ContactName",
                table: "ClientPayment");

            migrationBuilder.DropColumn(
                name: "VoidReason",
                table: "ClientInvoice");

            migrationBuilder.RenameColumn(
                name: "TransactionNumber",
                table: "ClientPayment",
                newName: "ReferenceNumber");

            migrationBuilder.RenameColumn(
                name: "Remarks",
                table: "ClientPayment",
                newName: "Notes");

            migrationBuilder.RenameColumn(
                name: "AmountReceived",
                table: "ClientPayment",
                newName: "Amount");

            migrationBuilder.RenameColumn(
                name: "Remarks",
                table: "ClientInvoice",
                newName: "Notes");
        }
    }
}
