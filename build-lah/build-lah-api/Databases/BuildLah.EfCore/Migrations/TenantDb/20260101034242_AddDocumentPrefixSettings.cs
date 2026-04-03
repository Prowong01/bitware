using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddDocumentPrefixSettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DocumentPrefixSettings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectPrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "P"),
                    QuotationPrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "Q"),
                    VarianceOrderPrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "VO"),
                    ClientInvoicePrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "INV"),
                    ClientPaymentPrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "PMT"),
                    VendorInvoicePrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "VINV"),
                    VendorPaymentPrefix = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "VPMT"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DocumentPrefixSettings", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DocumentPrefixSettings_CreatedAt",
                table: "DocumentPrefixSettings",
                column: "CreatedAt");

            // Seed default settings for existing tenants
            migrationBuilder.Sql(@"
                INSERT INTO DocumentPrefixSettings (Id, ProjectPrefix, QuotationPrefix, VarianceOrderPrefix,
                    ClientInvoicePrefix, ClientPaymentPrefix, VendorInvoicePrefix, VendorPaymentPrefix, CreatedAt)
                VALUES (NEWID(), 'P', 'Q', 'VO', 'INV', 'PMT', 'VINV', 'VPMT', GETUTCDATE())
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DocumentPrefixSettings");
        }
    }
}
