using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Siedro.Core.Migrations
{
    public partial class IndexCodigoRedefinicaoSenha : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Codigo",
                table: "RedefinicoesSenha",
                type: "varchar(64)",
                maxLength: 64,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_RedefinicoesSenha_Codigo",
                table: "RedefinicoesSenha",
                column: "Codigo");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_RedefinicoesSenha_Codigo",
                table: "RedefinicoesSenha");

            migrationBuilder.AlterColumn<string>(
                name: "Codigo",
                table: "RedefinicoesSenha",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "varchar(64)",
                oldMaxLength: 64,
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");
        }
    }
}
