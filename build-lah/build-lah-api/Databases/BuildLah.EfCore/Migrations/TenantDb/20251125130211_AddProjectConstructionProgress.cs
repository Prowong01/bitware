using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectConstructionProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProjectConstructionProgress",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ActivityName = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    DateRecorded = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectConstructionProgress", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectConstructionProgress_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectConstructionProgressAttachment",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectConstructionProgressId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AttachmentId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectConstructionProgressAttachment", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectConstructionProgressAttachment_Attachment_AttachmentId",
                        column: x => x.AttachmentId,
                        principalTable: "Attachment",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectConstructionProgressAttachment_ProjectConstructionProgress_ProjectConstructionProgressId",
                        column: x => x.ProjectConstructionProgressId,
                        principalTable: "ProjectConstructionProgress",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgress_CreatedAt",
                table: "ProjectConstructionProgress",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgress_DateRecorded",
                table: "ProjectConstructionProgress",
                column: "DateRecorded");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgress_ProjectId",
                table: "ProjectConstructionProgress",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgress_UpdatedBy",
                table: "ProjectConstructionProgress",
                column: "UpdatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgressAttachment_AttachmentId",
                table: "ProjectConstructionProgressAttachment",
                column: "AttachmentId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgressAttachment_ProjectConstructionProgressId",
                table: "ProjectConstructionProgressAttachment",
                column: "ProjectConstructionProgressId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectConstructionProgressAttachment_Type",
                table: "ProjectConstructionProgressAttachment",
                column: "Type");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectConstructionProgressAttachment");

            migrationBuilder.DropTable(
                name: "ProjectConstructionProgress");
        }
    }
}
