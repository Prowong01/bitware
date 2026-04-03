using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class RemoveAssignedUserFromProject : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Project_TenantUser_AssignedUserId",
                table: "Project");

            migrationBuilder.DropIndex(
                name: "IX_Project_AssignedUserId",
                table: "Project");

            migrationBuilder.DropColumn(
                name: "AssignedUserId",
                table: "Project");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "AssignedUserId",
                table: "Project",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Project_AssignedUserId",
                table: "Project",
                column: "AssignedUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_Project_TenantUser_AssignedUserId",
                table: "Project",
                column: "AssignedUserId",
                principalTable: "TenantUser",
                principalColumn: "Id");
        }
    }
}
