using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildLah.EfCore.Migrations.TenantDb
{
    /// <inheritdoc />
    public partial class RenameCollectionNameToContentCategoryAndIsStarredToIsPinned : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "IsStarred",
                table: "Folders",
                newName: "IsPinned");

            migrationBuilder.RenameIndex(
                name: "IX_Folders_IsStarred",
                table: "Folders",
                newName: "IX_Folders_IsPinned");

            migrationBuilder.RenameColumn(
                name: "IsStarred",
                table: "Attachment",
                newName: "IsPinned");

            migrationBuilder.RenameColumn(
                name: "CollectionName",
                table: "Attachment",
                newName: "ContentCategory");

            migrationBuilder.RenameIndex(
                name: "IX_Attachment_IsStarred",
                table: "Attachment",
                newName: "IX_Attachment_IsPinned");

            migrationBuilder.AddColumn<string>(
                name: "ContentCategory",
                table: "Folders",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ContentCategory",
                table: "Folders");

            migrationBuilder.RenameColumn(
                name: "IsPinned",
                table: "Folders",
                newName: "IsStarred");

            migrationBuilder.RenameIndex(
                name: "IX_Folders_IsPinned",
                table: "Folders",
                newName: "IX_Folders_IsStarred");

            migrationBuilder.RenameColumn(
                name: "IsPinned",
                table: "Attachment",
                newName: "IsStarred");

            migrationBuilder.RenameColumn(
                name: "ContentCategory",
                table: "Attachment",
                newName: "CollectionName");

            migrationBuilder.RenameIndex(
                name: "IX_Attachment_IsPinned",
                table: "Attachment",
                newName: "IX_Attachment_IsStarred");
        }
    }
}
