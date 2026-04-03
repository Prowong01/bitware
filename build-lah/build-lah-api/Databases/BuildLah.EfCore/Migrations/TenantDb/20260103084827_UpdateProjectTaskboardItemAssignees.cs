using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateProjectTaskboardItemAssignees : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ProjectTaskBoardItem_AssigneeId",
                table: "ProjectTaskBoardItem");

            migrationBuilder.DropColumn(
                name: "AssigneeId",
                table: "ProjectTaskBoardItem");

            migrationBuilder.CreateTable(
                name: "ProjectTaskBoardItemAssignee",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectTaskBoardItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AssigneeUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectTaskBoardItemAssignee", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectTaskBoardItemAssignee_ProjectTaskBoardItem_ProjectTaskBoardItemId",
                        column: x => x.ProjectTaskBoardItemId,
                        principalTable: "ProjectTaskBoardItem",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectTaskBoardItemAssignee_TenantUser_AssigneeUserId",
                        column: x => x.AssigneeUserId,
                        principalTable: "TenantUser",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItemAssignee_AssigneeUserId",
                table: "ProjectTaskBoardItemAssignee",
                column: "AssigneeUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItemAssignee_ItemId_UserId",
                table: "ProjectTaskBoardItemAssignee",
                columns: new[] { "ProjectTaskBoardItemId", "AssigneeUserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItemAssignee_ProjectTaskBoardItemId",
                table: "ProjectTaskBoardItemAssignee",
                column: "ProjectTaskBoardItemId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectTaskBoardItemAssignee");

            migrationBuilder.AddColumn<Guid>(
                name: "AssigneeId",
                table: "ProjectTaskBoardItem",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTaskBoardItem_AssigneeId",
                table: "ProjectTaskBoardItem",
                column: "AssigneeId");
        }
    }
}
