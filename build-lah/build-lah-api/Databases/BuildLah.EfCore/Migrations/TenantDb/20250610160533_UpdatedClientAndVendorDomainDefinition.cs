using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdatedClientAndVendorDomainDefinition : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VendorSupplier_Category_CategoryId",
                table: "VendorSupplier");

            migrationBuilder.DropIndex(
                name: "IX_VendorSupplier_CategoryId",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "VendorSupplier");

            migrationBuilder.AddColumn<string>(
                name: "AccountName",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AccountNumber",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AddressLine1",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AddressLine2",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Bank",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "City",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CompanyName",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ContactPerson",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Country",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CountryCode",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "VendorSupplier",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "PhoneNumber",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "PostalCode",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Remarks",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "State",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<string>(
                name: "Ic",
                table: "Client",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddColumn<string>(
                name: "CountryCode",
                table: "Client",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "VendorSupplierCategory",
                columns: table => new
                {
                    VendorSupplierId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VendorSupplierCategory", x => new { x.VendorSupplierId, x.CategoryId });
                    table.ForeignKey(
                        name: "FK_VendorSupplierCategory_Category_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Category",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_VendorSupplierCategory_VendorSupplier_VendorSupplierId",
                        column: x => x.VendorSupplierId,
                        principalTable: "VendorSupplier",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_VendorSupplierCategory_CategoryId",
                table: "VendorSupplierCategory",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_VendorSupplierCategory_VendorSupplierId",
                table: "VendorSupplierCategory",
                column: "VendorSupplierId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "VendorSupplierCategory");

            migrationBuilder.DropColumn(
                name: "AccountName",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "AccountNumber",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "AddressLine1",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "AddressLine2",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "Bank",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "City",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "CompanyName",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "ContactPerson",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "Country",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "CountryCode",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "PhoneNumber",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "PostalCode",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "Remarks",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "State",
                table: "VendorSupplier");

            migrationBuilder.DropColumn(
                name: "CountryCode",
                table: "Client");

            migrationBuilder.AddColumn<Guid>(
                name: "CategoryId",
                table: "VendorSupplier",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AlterColumn<string>(
                name: "Ic",
                table: "Client",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_VendorSupplier_CategoryId",
                table: "VendorSupplier",
                column: "CategoryId");

            migrationBuilder.AddForeignKey(
                name: "FK_VendorSupplier_Category_CategoryId",
                table: "VendorSupplier",
                column: "CategoryId",
                principalTable: "Category",
                principalColumn: "Id");
        }
    }
}
