using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectPaymentTimelineTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProjectPaymentTimeline",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Stage = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    Remark = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectPaymentTimeline", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectPaymentTimeline_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTimeline_DueDate",
                table: "ProjectPaymentTimeline",
                column: "DueDate");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTimeline_ProjectId",
                table: "ProjectPaymentTimeline",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTimeline_ProjectId_Status",
                table: "ProjectPaymentTimeline",
                columns: new[] { "ProjectId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectPaymentTimeline_Status",
                table: "ProjectPaymentTimeline",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectPaymentTimeline");
        }
    }
}
