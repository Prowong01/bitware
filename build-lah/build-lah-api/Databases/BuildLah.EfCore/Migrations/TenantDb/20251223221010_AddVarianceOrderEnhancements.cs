using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddVarianceOrderEnhancements : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "VoidReason",
                table: "ProjectVariance",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "VoidedBy",
                table: "ProjectVariance",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "VoidedDate",
                table: "ProjectVariance",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsOmission",
                table: "ProjectRow",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "OriginalAmount",
                table: "Project",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.CreateTable(
                name: "ProjectPaymentStageAdjustment",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectPaymentTermStageId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectVarianceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AdjustmentAmount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectPaymentStageAdjustment", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectPaymentStageAdjustment_ProjectPaymentTermStage_ProjectPaymentTermStageId",
                        column: x => x.ProjectPaymentTermStageId,
                        principalTable: "ProjectPaymentTermStage",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectPaymentStageAdjustment_ProjectVariance_ProjectVarianceId",
                        column: x => x.ProjectVarianceId,
                        principalTable: "ProjectVariance",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectPaymentStageAdjustment_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentStageAdjustment_ProjectId",
                table: "ProjectPaymentStageAdjustment",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentStageAdjustment_ProjectPaymentTermStageId",
                table: "ProjectPaymentStageAdjustment",
                column: "ProjectPaymentTermStageId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentStageAdjustment_ProjectVarianceId",
                table: "ProjectPaymentStageAdjustment",
                column: "ProjectVarianceId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentStageAdjustment_VarianceId_StageId",
                table: "ProjectPaymentStageAdjustment",
                columns: new[] { "ProjectVarianceId", "ProjectPaymentTermStageId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectPaymentStageAdjustment");

            migrationBuilder.DropColumn(
                name: "VoidReason",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "VoidedBy",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "VoidedDate",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "IsOmission",
                table: "ProjectRow");

            migrationBuilder.DropColumn(
                name: "OriginalAmount",
                table: "Project");
        }
    }
}
