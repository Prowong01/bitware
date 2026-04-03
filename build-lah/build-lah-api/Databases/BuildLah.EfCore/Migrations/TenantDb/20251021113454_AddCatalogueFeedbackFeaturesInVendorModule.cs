using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class AddCatalogueFeedbackFeaturesInVendorModule : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Name",
                table: "VendorSupplier");

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Catalogue",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VendorSupplierId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    AttachmentId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Catalogue", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Catalogue_Attachment_AttachmentId",
                        column: x => x.AttachmentId,
                        principalTable: "Attachment",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Catalogue_VendorSupplier_VendorSupplierId",
                        column: x => x.VendorSupplierId,
                        principalTable: "VendorSupplier",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "VendorFeedback",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VendorSupplierId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Comment = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    CreatedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VendorFeedback", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VendorFeedback_VendorSupplier_VendorSupplierId",
                        column: x => x.VendorSupplierId,
                        principalTable: "VendorSupplier",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_Catalogue_AttachmentId",
                table: "Catalogue",
                column: "AttachmentId");

            migrationBuilder.CreateIndex(
                name: "IX_Catalogue_VendorSupplierId",
                table: "Catalogue",
                column: "VendorSupplierId");

            migrationBuilder.CreateIndex(
                name: "IX_VendorFeedback_VendorSupplierId",
                table: "VendorFeedback",
                column: "VendorSupplierId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Catalogue");

            migrationBuilder.DropTable(
                name: "VendorFeedback");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "VendorSupplier");

            migrationBuilder.AddColumn<string>(
                name: "Name",
                table: "VendorSupplier",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
