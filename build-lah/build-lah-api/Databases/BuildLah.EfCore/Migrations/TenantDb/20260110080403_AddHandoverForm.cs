using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddHandoverForm : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "HandoverForm",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClientName = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    ContactName = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    ContactAddress = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ProjectCode = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    ConsultantUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RequiredWorkingDays = table.Column<int>(type: "int", nullable: false),
                    CreatedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DocumentUrl = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Status = table.Column<int>(type: "int", nullable: false, defaultValue: 2)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HandoverForm", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HandoverForm_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_HandoverForm_TenantUser_ConsultantUserId",
                        column: x => x.ConsultantUserId,
                        principalTable: "TenantUser",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_HandoverForm_ConsultantUserId",
                table: "HandoverForm",
                column: "ConsultantUserId");

            migrationBuilder.CreateIndex(
                name: "IX_HandoverForm_CreatedAt",
                table: "HandoverForm",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_HandoverForm_CreatedBy",
                table: "HandoverForm",
                column: "CreatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_HandoverForm_ProjectId",
                table: "HandoverForm",
                column: "ProjectId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_HandoverForm_Status",
                table: "HandoverForm",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "HandoverForm");
        }
    }
}
