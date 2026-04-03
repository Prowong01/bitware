using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectCommentMentions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProjectCommentMentions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectCommentId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    MentionedUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectCommentMentions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectCommentMentions_ProjectComment_ProjectCommentId",
                        column: x => x.ProjectCommentId,
                        principalTable: "ProjectComment",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectCommentMentions_TenantUser_MentionedUserId",
                        column: x => x.MentionedUserId,
                        principalTable: "TenantUser",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCommentMentions_MentionedUserId",
                table: "ProjectCommentMentions",
                column: "MentionedUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCommentMentions_ProjectCommentId",
                table: "ProjectCommentMentions",
                column: "ProjectCommentId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCommentMentions_ProjectCommentId_MentionedUserId",
                table: "ProjectCommentMentions",
                columns: new[] { "ProjectCommentId", "MentionedUserId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectCommentMentions");
        }
    }
}
