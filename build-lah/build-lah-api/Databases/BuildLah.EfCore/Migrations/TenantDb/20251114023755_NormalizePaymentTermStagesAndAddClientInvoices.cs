using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class NormalizePaymentTermStagesAndAddClientInvoices : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "PaymentTermStage",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PaymentTermId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StageNumber = table.Column<int>(type: "int", nullable: false),
                    Milestone = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Percentage = table.Column<decimal>(type: "decimal(5,4)", precision: 5, scale: 4, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PaymentTermStage", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PaymentTermStage_PaymentTerm_PaymentTermId",
                        column: x => x.PaymentTermId,
                        principalTable: "PaymentTerm",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ClientInvoice",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PaymentTermStageId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    InvoiceNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    IssuedDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    StageNumber = table.Column<int>(type: "int", nullable: false),
                    Milestone = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Percentage = table.Column<decimal>(type: "decimal(5,4)", precision: 5, scale: 4, nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    PaidAmount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false, defaultValue: 0m),
                    OutstandingAmount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientInvoice", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ClientInvoice_PaymentTermStage_PaymentTermStageId",
                        column: x => x.PaymentTermStageId,
                        principalTable: "PaymentTermStage",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ClientInvoice_Project_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Project",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ClientPayment",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClientInvoiceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PaymentNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    PaymentDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    PaymentMethod = table.Column<int>(type: "int", nullable: false),
                    ReferenceNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientPayment", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ClientPayment_ClientInvoice_ClientInvoiceId",
                        column: x => x.ClientInvoiceId,
                        principalTable: "ClientInvoice",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_CreatedAt",
                table: "ClientInvoice",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_DueDate",
                table: "ClientInvoice",
                column: "DueDate");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_InvoiceNumber",
                table: "ClientInvoice",
                column: "InvoiceNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_IsDeleted",
                table: "ClientInvoice",
                column: "IsDeleted");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_IssuedDate",
                table: "ClientInvoice",
                column: "IssuedDate");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_PaymentTermStageId",
                table: "ClientInvoice",
                column: "PaymentTermStageId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_ProjectId",
                table: "ClientInvoice",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_ProjectId_Status",
                table: "ClientInvoice",
                columns: new[] { "ProjectId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_Status",
                table: "ClientInvoice",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_ClientInvoice_Status_DueDate",
                table: "ClientInvoice",
                columns: new[] { "Status", "DueDate" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_ClientInvoiceId",
                table: "ClientPayment",
                column: "ClientInvoiceId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_ClientInvoiceId_PaymentDate",
                table: "ClientPayment",
                columns: new[] { "ClientInvoiceId", "PaymentDate" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_CreatedAt",
                table: "ClientPayment",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_IsDeleted",
                table: "ClientPayment",
                column: "IsDeleted");

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_PaymentDate",
                table: "ClientPayment",
                column: "PaymentDate");

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_PaymentMethod",
                table: "ClientPayment",
                column: "PaymentMethod");

            migrationBuilder.CreateIndex(
                name: "IX_ClientPayment_PaymentNumber",
                table: "ClientPayment",
                column: "PaymentNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTermStage_CreatedAt",
                table: "PaymentTermStage",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTermStage_IsDeleted",
                table: "PaymentTermStage",
                column: "IsDeleted");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTermStage_PaymentTermId",
                table: "PaymentTermStage",
                column: "PaymentTermId");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTermStage_PaymentTermId_StageNumber",
                table: "PaymentTermStage",
                columns: new[] { "PaymentTermId", "StageNumber" });

            migrationBuilder.CreateIndex(
                name: "IX_PaymentTermStage_StageNumber",
                table: "PaymentTermStage",
                column: "StageNumber");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ClientPayment");

            migrationBuilder.DropTable(
                name: "ClientInvoice");

            migrationBuilder.DropTable(
                name: "PaymentTermStage");
        }
    }
}
