using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class ChangeQuotationColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DiscountUnit",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "Rate",
                table: "ProjectRow");

            migrationBuilder.RenameColumn(
                name: "OrderNo",
                table: "ProjectVariance",
                newName: "VarianceNo");

            migrationBuilder.RenameColumn(
                name: "OrderCode",
                table: "ProjectVariance",
                newName: "VarianceCode");

            migrationBuilder.RenameIndex(
                name: "IX_ProjectVariance_OrderCode",
                table: "ProjectVariance",
                newName: "IX_ProjectVariance_VarianceCode");

            migrationBuilder.RenameColumn(
                name: "RevisionCode",
                table: "ProjectQuotation",
                newName: "QuotationCode");

            migrationBuilder.RenameIndex(
                name: "IX_ProjectQuotation_RevisionCode",
                table: "ProjectQuotation",
                newName: "IX_ProjectQuotation_QuotationCode");

            migrationBuilder.RenameColumn(
                name: "Name",
                table: "Project",
                newName: "ProjectCode");

            migrationBuilder.AddColumn<Guid>(
                name: "ProjectQuotationId",
                table: "ProjectSection",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "UnitPrice",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AlterColumn<int>(
                name: "Unit",
                table: "ProjectRow",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<decimal>(
                name: "TaxPercentage",
                table: "ProjectRow",
                type: "decimal(5,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)");

            migrationBuilder.AlterColumn<int>(
                name: "Quantity",
                table: "ProjectRow",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<Guid>(
                name: "ParentRowId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountPercentage",
                table: "ProjectRow",
                type: "decimal(5,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "CostPerUnit",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "Amount",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountAmount",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsHightlight",
                table: "ProjectRow",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<Guid>(
                name: "ItemId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ItemName",
                table: "ProjectRow",
                type: "nvarchar(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountAmount",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountPercentage",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "TotalAmount",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "PricePerUnit",
                table: "Item",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ProjectQuotationId",
                table: "ProjectSection");

            migrationBuilder.DropColumn(
                name: "DiscountAmount",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "IsHightlight",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "ItemId",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "ItemName",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "DiscountAmount",
                table: "ProjectQuotation");

            migrationBuilder.DropColumn(
                name: "DiscountPercentage",
                table: "ProjectQuotation");

            migrationBuilder.DropColumn(
                name: "TotalAmount",
                table: "ProjectQuotation");

            migrationBuilder.DropColumn(
                name: "PricePerUnit",
                table: "Item");

            migrationBuilder.RenameColumn(
                name: "VarianceNo",
                table: "ProjectVariance",
                newName: "OrderNo");

            migrationBuilder.RenameColumn(
                name: "VarianceCode",
                table: "ProjectVariance",
                newName: "OrderCode");

            migrationBuilder.RenameIndex(
                name: "IX_ProjectVariance_VarianceCode",
                table: "ProjectVariance",
                newName: "IX_ProjectVariance_OrderCode");

            migrationBuilder.RenameColumn(
                name: "QuotationCode",
                table: "ProjectQuotation",
                newName: "RevisionCode");

            migrationBuilder.RenameIndex(
                name: "IX_ProjectQuotation_QuotationCode",
                table: "ProjectQuotation",
                newName: "IX_ProjectQuotation_RevisionCode");

            migrationBuilder.RenameColumn(
                name: "ProjectCode",
                table: "Project",
                newName: "Name");

            migrationBuilder.AlterColumn<decimal>(
                name: "UnitPrice",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "Unit",
                table: "ProjectRow",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "TaxPercentage",
                table: "ProjectRow",
                type: "decimal(5,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "Quantity",
                table: "ProjectRow",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "ParentRowId",
                table: "ProjectRow",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountPercentage",
                table: "ProjectRow",
                type: "decimal(5,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "CostPerUnit",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "Amount",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldNullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountUnit",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "Rate",
                table: "ProjectRow",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);
        }
    }
}
