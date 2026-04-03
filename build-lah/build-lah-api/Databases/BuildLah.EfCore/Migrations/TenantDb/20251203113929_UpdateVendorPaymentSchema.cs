using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateVendorPaymentSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PaidThrough",
                table: "VendorPayments");

            migrationBuilder.RenameColumn(
                name: "ReferenceNumber",
                table: "VendorPayments",
                newName: "TransactionNumber");

            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "VendorPayments",
                newName: "Remarks");

            migrationBuilder.RenameColumn(
                name: "Amount",
                table: "VendorPayments",
                newName: "AmountPaid");

            migrationBuilder.CreateIndex(
                name: "IX_VendorPayments_ReceiptAttachmentId",
                table: "VendorPayments",
                column: "ReceiptAttachmentId",
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_VendorPayments_Attachment_ReceiptAttachmentId",
                table: "VendorPayments",
                column: "ReceiptAttachmentId",
                principalTable: "Attachment",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VendorPayments_Attachment_ReceiptAttachmentId",
                table: "VendorPayments");

            migrationBuilder.DropIndex(
                name: "IX_VendorPayments_ReceiptAttachmentId",
                table: "VendorPayments");

            migrationBuilder.RenameColumn(
                name: "TransactionNumber",
                table: "VendorPayments",
                newName: "ReferenceNumber");

            migrationBuilder.RenameColumn(
                name: "Remarks",
                table: "VendorPayments",
                newName: "Notes");

            migrationBuilder.RenameColumn(
                name: "AmountPaid",
                table: "VendorPayments",
                newName: "Amount");

            migrationBuilder.AddColumn<string>(
                name: "PaidThrough",
                table: "VendorPayments",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");
        }
    }
}
