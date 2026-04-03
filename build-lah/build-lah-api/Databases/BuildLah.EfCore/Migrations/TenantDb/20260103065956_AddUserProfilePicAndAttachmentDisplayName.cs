using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddUserProfilePicAndAttachmentDisplayName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "IdentityNo",
                table: "TenantUser",
                type: "nvarchar(25)",
                maxLength: 25,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(25)",
                oldMaxLength: 25);

            migrationBuilder.AddColumn<Guid>(
                name: "ProfileAttachmentId",
                table: "TenantUser",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DisplayName",
                table: "Attachment",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_TenantUser_ProfileAttachmentId",
                table: "TenantUser",
                column: "ProfileAttachmentId");

            migrationBuilder.AddForeignKey(
                name: "FK_TenantUser_Attachment_ProfileAttachmentId",
                table: "TenantUser",
                column: "ProfileAttachmentId",
                principalTable: "Attachment",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TenantUser_Attachment_ProfileAttachmentId",
                table: "TenantUser");

            migrationBuilder.DropIndex(
                name: "IX_TenantUser_ProfileAttachmentId",
                table: "TenantUser");

            migrationBuilder.DropColumn(
                name: "ProfileAttachmentId",
                table: "TenantUser");

            migrationBuilder.DropColumn(
                name: "DisplayName",
                table: "Attachment");

            migrationBuilder.AlterColumn<string>(
                name: "IdentityNo",
                table: "TenantUser",
                type: "nvarchar(25)",
                maxLength: 25,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(25)",
                oldMaxLength: 25,
                oldNullable: true);
        }
    }
}
