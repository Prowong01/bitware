using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateSiteUpdateForm : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "SiteUpdateForm",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedBy",
                table: "SiteUpdateForm",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "SiteUpdateForm",
                type: "int",
                nullable: false,
                defaultValue: 2);

            migrationBuilder.CreateIndex(
                name: "IX_SiteUpdateForm_CreatedAt",
                table: "SiteUpdateForm",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_SiteUpdateForm_CreatedBy",
                table: "SiteUpdateForm",
                column: "CreatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_SiteUpdateForm_Status",
                table: "SiteUpdateForm",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_SiteUpdateForm_CreatedAt",
                table: "SiteUpdateForm");

            migrationBuilder.DropIndex(
                name: "IX_SiteUpdateForm_CreatedBy",
                table: "SiteUpdateForm");

            migrationBuilder.DropIndex(
                name: "IX_SiteUpdateForm_Status",
                table: "SiteUpdateForm");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "SiteUpdateForm");

            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "SiteUpdateForm");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "SiteUpdateForm");
        }
    }
}
