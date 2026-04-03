using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class ChangeProjectsColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Project_PaymentTerm_PaymentTermId",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_Project_PaymentTermId",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "Location",
                table: "Project");

            migrationBuilder.RenameColumn(
                name: "ProjectId",
                table: "ProjectQuotation",
                newName: "LeadId");

            migrationBuilder.RenameIndex(
                name: "IX_ProjectQuotation_ProjectId",
                table: "ProjectQuotation",
                newName: "IX_ProjectQuotation_LeadId");

            migrationBuilder.RenameColumn(
                name: "CurrentStage",
                table: "Project",
                newName: "ProjectNo");

            migrationBuilder.AddColumn<Guid>(
                name: "QuotationId",
                table: "Project",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AlterColumn<string>(
                name: "Notes",
                table: "ProjectVariance",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000);

            migrationBuilder.AlterColumn<Guid>(
                name: "ProjectVarianceId",
                table: "ProjectSection",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AlterColumn<bool>(
                name: "IsHightlight",
                table: "ProjectRow",
                type: "bit",
                nullable: false,
                defaultValue: false,
                oldClrType: typeof(bool),
                oldType: "bit");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "ProjectRow",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000);

            migrationBuilder.AlterColumn<decimal>(
                name: "TotalAmount",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountPercentage",
                table: "ProjectQuotation",
                type: "decimal(5,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountAmount",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AddColumn<int>(
                name: "QuotationNo",
                table: "ProjectQuotation",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "ProjectQuotation",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "QuotationNo",
                table: "ProjectQuotation");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "ProjectQuotation");

            migrationBuilder.RenameColumn(
                name: "LeadId",
                table: "ProjectQuotation",
                newName: "ProjectId");

            migrationBuilder.RenameIndex(
                name: "IX_ProjectQuotation_LeadId",
                table: "ProjectQuotation",
                newName: "IX_ProjectQuotation_ProjectId");

            migrationBuilder.DropColumn(
                name: "QuotationId",
                table: "Project");

            migrationBuilder.RenameColumn(
                name: "ProjectNo",
                table: "Project",
                newName: "CurrentStage");

            migrationBuilder.AlterColumn<string>(
                name: "Notes",
                table: "ProjectVariance",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "ProjectVarianceId",
                table: "ProjectSection",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.AlterColumn<bool>(
                name: "IsHightlight",
                table: "ProjectRow",
                type: "bit",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "bit",
                oldDefaultValue: false);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "ProjectRow",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "TotalAmount",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountPercentage",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountAmount",
                table: "ProjectQuotation",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Location",
                table: "Project",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_Project_PaymentTermId",
                table: "Project",
                column: "PaymentTermId");

            migrationBuilder.AddForeignKey(
                name: "FK_Project_PaymentTerm_PaymentTermId",
                table: "Project",
                column: "PaymentTermId",
                principalTable: "PaymentTerm",
                principalColumn: "Id");
        }
    }
}
