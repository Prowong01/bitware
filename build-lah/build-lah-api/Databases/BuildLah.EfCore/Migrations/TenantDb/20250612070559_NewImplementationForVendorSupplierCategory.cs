using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class NewImplementationForVendorSupplierCategory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_VendorSupplierCategory",
                table: "VendorSupplierCategory");

            migrationBuilder.DropIndex(
                name: "IX_VendorSupplierCategory_VendorSupplierId",
                table: "VendorSupplierCategory");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "VendorSupplier");

            migrationBuilder.AlterColumn<string>(
                name: "Ic",
                table: "Client",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_VendorSupplierCategory",
                table: "VendorSupplierCategory",
                column: "Id");

            migrationBuilder.CreateIndex(
                name: "IX_VendorSupplierCategory_VendorSupplierId_CategoryId",
                table: "VendorSupplierCategory",
                columns: new[] { "VendorSupplierId", "CategoryId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_VendorSupplierCategory",
                table: "VendorSupplierCategory");

            migrationBuilder.DropIndex(
                name: "IX_VendorSupplierCategory_VendorSupplierId_CategoryId",
                table: "VendorSupplierCategory");

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "VendorSupplier",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AlterColumn<string>(
                name: "Ic",
                table: "Client",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddPrimaryKey(
                name: "PK_VendorSupplierCategory",
                table: "VendorSupplierCategory",
                columns: new[] { "VendorSupplierId", "CategoryId" });

            migrationBuilder.CreateIndex(
                name: "IX_VendorSupplierCategory_VendorSupplierId",
                table: "VendorSupplierCategory",
                column: "VendorSupplierId");
        }
    }
}
