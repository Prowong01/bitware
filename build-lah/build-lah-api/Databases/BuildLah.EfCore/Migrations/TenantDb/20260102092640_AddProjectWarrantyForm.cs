using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectWarrantyForm : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "WarrantyForm",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClientName = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    ContactName = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    ContactAddress = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ProjectNumber = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    ConsultantUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RequiredWorkingDays = table.Column<int>(type: "int", nullable: false),
                    DateOfHandover = table.Column<DateTime>(type: "datetime2", nullable: false),
                    WarrantyValidUntilDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DocumentUrl = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Status = table.Column<int>(type: "int", nullable: false, defaultValue: 2)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WarrantyForm", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WarrantyForm_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_WarrantyForm_TenantUser_ConsultantUserId",
                        column: x => x.ConsultantUserId,
                        principalTable: "TenantUser",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_ConsultantUserId",
                table: "WarrantyForm",
                column: "ConsultantUserId");

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_CreatedAt",
                table: "WarrantyForm",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_CreatedBy",
                table: "WarrantyForm",
                column: "CreatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_DateOfHandover",
                table: "WarrantyForm",
                column: "DateOfHandover");

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_ProjectId",
                table: "WarrantyForm",
                column: "ProjectId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_Status",
                table: "WarrantyForm",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_WarrantyForm_WarrantyValidUntilDate",
                table: "WarrantyForm",
                column: "WarrantyValidUntilDate");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WarrantyForm");
        }
    }
}
