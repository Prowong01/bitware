using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddAuthorToVendorFeedback : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_VendorFeedback_CreatedBy",
                table: "VendorFeedback",
                column: "CreatedBy");

            migrationBuilder.AddForeignKey(
                name: "FK_VendorFeedback_TenantUser_CreatedBy",
                table: "VendorFeedback",
                column: "CreatedBy",
                principalTable: "TenantUser",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VendorFeedback_TenantUser_CreatedBy",
                table: "VendorFeedback");

            migrationBuilder.DropIndex(
                name: "IX_VendorFeedback_CreatedBy",
                table: "VendorFeedback");
        }
    }
}
