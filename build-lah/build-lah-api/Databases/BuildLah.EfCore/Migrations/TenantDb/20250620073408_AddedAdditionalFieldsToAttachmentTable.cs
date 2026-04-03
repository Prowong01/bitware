using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddedAdditionalFieldsToAttachmentTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BlobPath",
                table: "Attachment",
                type: "nvarchar(450)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OriginalFileName",
                table: "Attachment",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_Attachment_BlobPath",
                table: "Attachment",
                column: "BlobPath");

            migrationBuilder.CreateIndex(
                name: "IX_Attachment_CreatedAt",
                table: "Attachment",
                column: "CreatedAt");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Attachment_BlobPath",
                table: "Attachment");

            migrationBuilder.DropIndex(
                name: "IX_Attachment_CreatedAt",
                table: "Attachment");

            migrationBuilder.DropColumn(
                name: "BlobPath",
                table: "Attachment");

            migrationBuilder.DropColumn(
                name: "OriginalFileName",
                table: "Attachment");
        }
    }
}
