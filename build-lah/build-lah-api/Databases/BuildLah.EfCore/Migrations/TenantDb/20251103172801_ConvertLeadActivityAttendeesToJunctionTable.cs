using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class ConvertLeadActivityAttendeesToJunctionTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Attendees",
                table: "LeadActivity");

            migrationBuilder.CreateTable(
                name: "LeadActivityAttendee",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    LeadActivityId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AttendeeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LeadActivityAttendee", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LeadActivityAttendee_LeadActivity_LeadActivityId",
                        column: x => x.LeadActivityId,
                        principalTable: "LeadActivity",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_LeadActivityAttendee_TenantUser_AttendeeId",
                        column: x => x.AttendeeId,
                        principalTable: "TenantUser",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivityAttendee_ActivityIdAttendeeId",
                table: "LeadActivityAttendee",
                columns: new[] { "LeadActivityId", "AttendeeId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivityAttendee_AttendeeId",
                table: "LeadActivityAttendee",
                column: "AttendeeId");

            migrationBuilder.CreateIndex(
                name: "IX_LeadActivityAttendee_LeadActivityId",
                table: "LeadActivityAttendee",
                column: "LeadActivityId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LeadActivityAttendee");

            migrationBuilder.AddColumn<string>(
                name: "Attendees",
                table: "LeadActivity",
                type: "nvarchar(512)",
                maxLength: 512,
                nullable: false,
                defaultValue: "");
        }
    }
}
