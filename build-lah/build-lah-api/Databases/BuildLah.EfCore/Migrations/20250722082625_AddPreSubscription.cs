using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations
{
    /// <inheritdoc />
    public partial class AddPreSubscription : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "StripeCustomerId",
                table: "Subscription",
                newName: "IPay88Id");

            migrationBuilder.AddColumn<Guid>(
                name: "ProductId",
                table: "Subscription",
                type: "uniqueidentifier",
                nullable: true,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<DateTime>(
                name: "SubscriptionEndDate",
                table: "Subscription",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SubscriptionStatus",
                table: "Subscription",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "PoolCategory",
                table: "Product",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "PreSubscription",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TenantId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    AdminName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IdentityNo = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PhoneNumber = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ProductCurrencyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PoolCategory = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PreSubscription", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Subscription_ProductId",
                table: "Subscription",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_PreSubscription_TenantId",
                table: "PreSubscription",
                column: "TenantId",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Subscription_ProductCurrency_ProductId",
                table: "Subscription",
                column: "ProductId",
                principalTable: "ProductCurrency",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Subscription_ProductCurrency_ProductId",
                table: "Subscription");

            migrationBuilder.DropTable(
                name: "PreSubscription");

            migrationBuilder.DropIndex(
                name: "IX_Subscription_ProductId",
                table: "Subscription");

            migrationBuilder.DropColumn(
                name: "ProductId",
                table: "Subscription");

            migrationBuilder.DropColumn(
                name: "SubscriptionEndDate",
                table: "Subscription");

            migrationBuilder.DropColumn(
                name: "SubscriptionStatus",
                table: "Subscription");

            migrationBuilder.DropColumn(
                name: "PoolCategory",
                table: "Product");

            migrationBuilder.RenameColumn(
                name: "IPay88Id",
                table: "Subscription",
                newName: "StripeCustomerId");
        }
    }
}
