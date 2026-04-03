using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddProjectTimelineAndRefactorProjectAttachment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BlobUrl",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "ModifiedAt",
                table: "ProjectAttachment");

            migrationBuilder.RenameColumn(
                name: "PropertyName",
                table: "Project",
                newName: "ProjectName");

            migrationBuilder.AddColumn<decimal>(
                name: "ProjectProgress",
                table: "Project",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<Guid>(
                name: "AttachmentId",
                table: "ProjectAttachment",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<int>(
                name: "Category",
                table: "ProjectAttachment",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<Guid>(
                name: "UploaderUserId",
                table: "ProjectAttachment",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<DateTime>(
                name: "BuildWorksStartedAt",
                table: "Project",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ClientName",
                table: "Project",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<decimal>(
                name: "ContractValue",
                table: "Project",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "CurrentProgress",
                table: "Project",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "EstimatedCompletionDate",
                table: "Project",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsPinned",
                table: "Project",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "ProjectTimeline",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Category = table.Column<int>(type: "int", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StartAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectTimeline", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectTimeline_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAttachment_AttachmentId",
                table: "ProjectAttachment",
                column: "AttachmentId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAttachment_ProjectId",
                table: "ProjectAttachment",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAttachment_ProjectId_Category",
                table: "ProjectAttachment",
                columns: new[] { "ProjectId", "Category" });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTimeline_ProjectId",
                table: "ProjectTimeline",
                column: "ProjectId");

            migrationBuilder.AddForeignKey(
                name: "FK_Project_ProjectQuotation_QuotationId",
                table: "Project",
                column: "QuotationId",
                principalTable: "ProjectQuotation",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectAttachment_Attachment_AttachmentId",
                table: "ProjectAttachment",
                column: "AttachmentId",
                principalTable: "Attachment",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectAttachment_Project_ProjectId",
                table: "ProjectAttachment",
                column: "ProjectId",
                principalTable: "Project",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectQuotation_Lead_LeadId",
                table: "ProjectQuotation",
                column: "LeadId",
                principalTable: "Lead",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Project_ProjectQuotation_QuotationId",
                table: "Project");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectAttachment_Attachment_AttachmentId",
                table: "ProjectAttachment");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectAttachment_Project_ProjectId",
                table: "ProjectAttachment");

            migrationBuilder.DropForeignKey(
                name: "FK_ProjectQuotation_Lead_LeadId",
                table: "ProjectQuotation");

            migrationBuilder.DropTable(
                name: "ProjectTimeline");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAttachment_AttachmentId",
                table: "ProjectAttachment");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAttachment_ProjectId",
                table: "ProjectAttachment");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAttachment_ProjectId_Category",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "AttachmentId",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "Category",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "UploaderUserId",
                table: "ProjectAttachment");

            migrationBuilder.DropColumn(
                name: "BuildWorksStartedAt",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "ClientName",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "ContractValue",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "CurrentProgress",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "EstimatedCompletionDate",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "IsPinned",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "ProjectProgress",
                table: "Project");

            migrationBuilder.RenameColumn(
                name: "ProjectName",
                table: "Project",
                newName: "PropertyName");

            migrationBuilder.AddColumn<string>(
                name: "BlobUrl",
                table: "ProjectAttachment",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "ProjectAttachment",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "ProjectAttachment",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "ModifiedAt",
                table: "ProjectAttachment",
                type: "datetime2",
                nullable: true);
        }
    }
}
