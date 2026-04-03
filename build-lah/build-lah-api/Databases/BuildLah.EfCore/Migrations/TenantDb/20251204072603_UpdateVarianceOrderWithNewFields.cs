using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateVarianceOrderWithNewFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "ProjectVariance",
                newName: "Remarks");

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedBy",
                table: "ProjectVariance",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountAmount",
                table: "ProjectVariance",
                type: "decimal(18,2)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountPercentage",
                table: "ProjectVariance",
                type: "decimal(5,2)",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedBy",
                table: "ProjectQuotation",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "DiscountAmount",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "DiscountPercentage",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "ProjectQuotation");

            migrationBuilder.RenameColumn(
                name: "Remarks",
                table: "ProjectVariance",
                newName: "Notes");
        }
    }
}
