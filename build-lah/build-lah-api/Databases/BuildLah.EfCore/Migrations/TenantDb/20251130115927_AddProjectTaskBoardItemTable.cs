using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectTaskBoardItemTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TaskBoardData",
                table: "ProjectTaskBoard");

            migrationBuilder.CreateTable(
                name: "ProjectTaskBoardItem",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TaskBoardId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IsHeader = table.Column<bool>(type: "bit", nullable: false),
                    HeaderText = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    TaskName = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IsDone = table.Column<bool>(type: "bit", nullable: false),
                    DueDateTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    AssigneeId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DisplayOrder = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectTaskBoardItem", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectTaskBoardItem_ProjectTaskBoard_TaskBoardId",
                        column: x => x.TaskBoardId,
                        principalTable: "ProjectTaskBoard",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItem_AssigneeId",
                table: "ProjectTaskBoardItem",
                column: "AssigneeId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItem_TaskBoardId",
                table: "ProjectTaskBoardItem",
                column: "TaskBoardId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItem_TaskBoardId_DisplayOrder",
                table: "ProjectTaskBoardItem",
                columns: new[] { "TaskBoardId", "DisplayOrder" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectTaskBoardItem");

            migrationBuilder.AddColumn<string>(
                name: "TaskBoardData",
                table: "ProjectTaskBoard",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
