using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class ImplementProjectPaymentTermSnapshotAndStageBasedTracking : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientInvoice_PaymentTermStage_PaymentTermStageId",
                table: "ClientInvoice");

            migrationBuilder.DropColumn(
                name: "Stage",
                table: "ProjectPaymentTimeline");

            migrationBuilder.RenameColumn(
                name: "PaymentTermStageId",
                table: "ClientInvoice",
                newName: "ProjectPaymentTermStageId");

            migrationBuilder.RenameIndex(
                name: "IX_ClientInvoice_PaymentTermStageId",
                table: "ClientInvoice",
                newName: "IX_ClientInvoice_ProjectPaymentTermStageId");

            migrationBuilder.AlterColumn<DateTime>(
                name: "DueDate",
                table: "ProjectPaymentTimeline",
                type: "datetime2",
                nullable: true,
                oldClrType: typeof(DateTime),
                oldType: "datetime2");

            migrationBuilder.AddColumn<Guid>(
                name: "ProjectPaymentTermStageId",
                table: "ProjectPaymentTimeline",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateTable(
                name: "ProjectPaymentTerm",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectPaymentTerm", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectPaymentTerm_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectPaymentTermStage",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectPaymentTermId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StageNumber = table.Column<int>(type: "int", nullable: false),
                    Milestone = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Percentage = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectPaymentTermStage", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectPaymentTermStage_ProjectPaymentTerm_ProjectPaymentTermId",
                        column: x => x.ProjectPaymentTermId,
                        principalTable: "ProjectPaymentTerm",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTimeline_ProjectPaymentTermStageId",
                table: "ProjectPaymentTimeline",
                column: "ProjectPaymentTermStageId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTerm_ProjectId",
                table: "ProjectPaymentTerm",
                column: "ProjectId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTermStage_ProjectPaymentTermId",
                table: "ProjectPaymentTermStage",
                column: "ProjectPaymentTermId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTermStage_ProjectPaymentTermId_StageNumber",
                table: "ProjectPaymentTermStage",
                columns: new[] { "ProjectPaymentTermId", "StageNumber" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_ClientInvoice_ProjectPaymentTermStage_ProjectPaymentTermStageId",
                table: "ClientInvoice",
                column: "ProjectPaymentTermStageId",
                principalTable: "ProjectPaymentTermStage",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectPaymentTimeline_ProjectPaymentTermStage_ProjectPaymentTermStageId",
                table: "ProjectPaymentTimeline",
                column: "ProjectPaymentTermStageId",
                principalTable: "ProjectPaymentTermStage",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientInvoice_ProjectPaymentTermStage_ProjectPaymentTermStageId",
                table: "ClientInvoice");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectPaymentTimeline_ProjectPaymentTermStage_ProjectPaymentTermStageId",
                table: "ProjectPaymentTimeline");

            migrationBuilder.DropTable(
                name: "ProjectPaymentTermStage");

            migrationBuilder.DropTable(
                name: "ProjectPaymentTerm");

            migrationBuilder.DropIndex(
                name: "IX_ProjectPaymentTimeline_ProjectPaymentTermStageId",
                table: "ProjectPaymentTimeline");

            migrationBuilder.DropColumn(
                name: "ProjectPaymentTermStageId",
                table: "ProjectPaymentTimeline");

            migrationBuilder.RenameColumn(
                name: "ProjectPaymentTermStageId",
                table: "ClientInvoice",
                newName: "PaymentTermStageId");

            migrationBuilder.RenameIndex(
                name: "IX_ClientInvoice_ProjectPaymentTermStageId",
                table: "ClientInvoice",
                newName: "IX_ClientInvoice_PaymentTermStageId");

            migrationBuilder.AlterColumn<DateTime>(
                name: "DueDate",
                table: "ProjectPaymentTimeline",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified),
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Stage",
                table: "ProjectPaymentTimeline",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddForeignKey(
                name: "FK_ClientInvoice_PaymentTermStage_PaymentTermStageId",
                table: "ClientInvoice",
                column: "PaymentTermStageId",
                principalTable: "PaymentTermStage",
                principalColumn: "Id");
        }
    }
}
