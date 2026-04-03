using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class remove_aws_endpoint_temp : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AwsAppTopicEndpoint",
                table: "TenantDevice");

            migrationBuilder.DropColumn(
                name: "AwsDeviceEndpoint",
                table: "TenantDevice");

            migrationBuilder.DropColumn(
                name: "AwsDeviceTopicEndpoint",
                table: "TenantDevice");

            migrationBuilder.DropColumn(
                name: "AwsAppTopicEndpoint",
                table: "Device");

            migrationBuilder.DropColumn(
                name: "AwsDeviceEndpoint",
                table: "Device");

            migrationBuilder.DropColumn(
                name: "AwsDeviceTopicEndpoint",
                table: "Device");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AwsAppTopicEndpoint",
                table: "TenantDevice",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AwsDeviceEndpoint",
                table: "TenantDevice",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AwsDeviceTopicEndpoint",
                table: "TenantDevice",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AwsAppTopicEndpoint",
                table: "Device",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AwsDeviceEndpoint",
                table: "Device",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AwsDeviceTopicEndpoint",
                table: "Device",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
