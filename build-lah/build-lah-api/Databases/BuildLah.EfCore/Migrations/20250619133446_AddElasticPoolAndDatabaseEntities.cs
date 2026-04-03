using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations
{
    /// <inheritdoc />
    public partial class AddElasticPoolAndDatabaseEntities : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ConnectionString",
                table: "Subscription");

            migrationBuilder.AddColumn<Guid>(
                name: "PoolDatabaseId",
                table: "Subscription",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Pool",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PoolResourceId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    PoolName = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    PoolCategory = table.Column<int>(type: "int", nullable: false),
                    DatabaseCount = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Pool", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PoolDatabase",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DatabaseName = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ConnectionString = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PoolId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PoolDatabase", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PoolDatabase_Pool_PoolId",
                        column: x => x.PoolId,
                        principalTable: "Pool",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_Subscription_PoolDatabaseId",
                table: "Subscription",
                column: "PoolDatabaseId");

            migrationBuilder.CreateIndex(
                name: "IX_Pool_PoolName",
                table: "Pool",
                column: "PoolName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Pool_PoolResourceId",
                table: "Pool",
                column: "PoolResourceId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PoolDatabase_DatabaseName",
                table: "PoolDatabase",
                column: "DatabaseName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PoolDatabase_PoolId",
                table: "PoolDatabase",
                column: "PoolId");

            migrationBuilder.AddForeignKey(
                name: "FK_Subscription_PoolDatabase_PoolDatabaseId",
                table: "Subscription",
                column: "PoolDatabaseId",
                principalTable: "PoolDatabase",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Subscription_PoolDatabase_PoolDatabaseId",
                table: "Subscription");

            migrationBuilder.DropTable(
                name: "PoolDatabase");

            migrationBuilder.DropTable(
                name: "Pool");

            migrationBuilder.DropIndex(
                name: "IX_Subscription_PoolDatabaseId",
                table: "Subscription");

            migrationBuilder.DropColumn(
                name: "PoolDatabaseId",
                table: "Subscription");

            migrationBuilder.AddColumn<string>(
                name: "ConnectionString",
                table: "Subscription",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
