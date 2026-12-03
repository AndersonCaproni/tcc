using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Siedro.Core.Migrations
{
    public partial class AddQtdPerguntaFase : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "QtdPerguntas",
                table: "Fases",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "QtdPerguntas",
                table: "Fases");
        }
    }
}
