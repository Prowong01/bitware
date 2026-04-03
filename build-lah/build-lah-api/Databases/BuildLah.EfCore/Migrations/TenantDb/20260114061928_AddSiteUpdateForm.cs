using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddSiteUpdateForm : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SiteUpdateForm",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectManagerId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Updates = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SiteUpdateForm", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SiteUpdateForm_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_SiteUpdateForm_TenantUser_ProjectManagerId",
                        column: x => x.ProjectManagerId,
                        principalTable: "TenantUser",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_SiteUpdateForm_ProjectId",
                table: "SiteUpdateForm",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_SiteUpdateForm_ProjectManagerId",
                table: "SiteUpdateForm",
                column: "ProjectManagerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SiteUpdateForm");
        }
    }
}
