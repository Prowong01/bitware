using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectTaskBoardTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProjectTaskBoard",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TaskBoardName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    TaskBoardData = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectTaskBoard", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectTaskBoard_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoard_CreatedAt",
                table: "ProjectTaskBoard",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoard_ProjectId",
                table: "ProjectTaskBoard",
                column: "ProjectId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectTaskBoard");
        }
    }
}
