using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Siedro.Core.Migrations
{
    public partial class AddCorHexNivel : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CorHex",
                table: "Niveis",
                type: "varchar(7)",
                nullable: true,
                defaultValue: "#808080")
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CorHex",
                table: "Niveis");
        }
    }
}
