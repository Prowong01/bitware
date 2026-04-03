using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddAttachmentCommentAndMentions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AttachmentComment",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AttachmentId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CommentedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Comment = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AttachmentComment", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AttachmentComment_Attachment_AttachmentId",
                        column: x => x.AttachmentId,
                        principalTable: "Attachment",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "AttachmentCommentMention",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AttachmentCommentId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    MentionedUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AttachmentCommentMention", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AttachmentCommentMention_AttachmentComment_AttachmentCommentId",
                        column: x => x.AttachmentCommentId,
                        principalTable: "AttachmentComment",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_AttachmentComment_AttachmentId",
                table: "AttachmentComment",
                column: "AttachmentId");

            migrationBuilder.CreateIndex(
                name: "IX_AttachmentComment_CommentedBy",
                table: "AttachmentComment",
                column: "CommentedBy");

            migrationBuilder.CreateIndex(
                name: "IX_AttachmentComment_CreatedAt",
                table: "AttachmentComment",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_AttachmentCommentMention_AttachmentCommentId",
                table: "AttachmentCommentMention",
                column: "AttachmentCommentId");

            migrationBuilder.CreateIndex(
                name: "IX_AttachmentCommentMention_MentionedUserId",
                table: "AttachmentCommentMention",
                column: "MentionedUserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AttachmentCommentMention");

            migrationBuilder.DropTable(
                name: "AttachmentComment");
        }
    }
}
