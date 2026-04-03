using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateFormsDocumentAttachmentId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DocumentUrl",
                table: "WarrantyForm");

            migrationBuilder.DropColumn(
                name: "DocumentUrl",
                table: "SiteUpdateForm");

            migrationBuilder.DropColumn(
                name: "DocumentUrl",
                table: "HandoverForm");

            migrationBuilder.DropColumn(
                name: "DocumentUrl",
                table: "DefectChecklistForm");

            migrationBuilder.AddColumn<Guid>(
                name: "DocumentAttachmentId",
                table: "WarrantyForm",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "DocumentAttachmentId",
                table: "SiteUpdateForm",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "DocumentAttachmentId",
                table: "HandoverForm",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "DocumentAttachmentId",
                table: "DefectChecklistForm",
                type: "uniqueidentifier",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DocumentAttachmentId",
                table: "WarrantyForm");

            migrationBuilder.DropColumn(
                name: "DocumentAttachmentId",
                table: "SiteUpdateForm");

            migrationBuilder.DropColumn(
                name: "DocumentAttachmentId",
                table: "HandoverForm");

            migrationBuilder.DropColumn(
                name: "DocumentAttachmentId",
                table: "DefectChecklistForm");

            migrationBuilder.AddColumn<string>(
                name: "DocumentUrl",
                table: "WarrantyForm",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DocumentUrl",
                table: "SiteUpdateForm",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DocumentUrl",
                table: "HandoverForm",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DocumentUrl",
                table: "DefectChecklistForm",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
