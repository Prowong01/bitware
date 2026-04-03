using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class UpdateProjectVarianceWithApprovalWorkflow : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedDate",
                table: "ProjectVariance",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "ProjectVariance",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "ProjectVariance",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "ProjectVariance",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "RejectedDate",
                table: "ProjectVariance",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RejectionReason",
                table: "ProjectVariance",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "ProjectVariance",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "SubmittedDate",
                table: "ProjectVariance",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectVariance_Project_ProjectId",
                table: "ProjectVariance",
                column: "ProjectId",
                principalTable: "Project",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectVariance_Project_ProjectId",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "ApprovedDate",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "RejectedDate",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "RejectionReason",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "ProjectVariance");

            migrationBuilder.DropColumn(
                name: "SubmittedDate",
                table: "ProjectVariance");
        }
    }
}
