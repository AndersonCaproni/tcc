using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Siedro.Core.Migrations
{
    public partial class AddIdiomaPerguntaIdPergunta : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "IdiomaPerguntaId",
                table: "Perguntas",
                type: "bigint",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Perguntas_IdiomaPerguntaId",
                table: "Perguntas",
                column: "IdiomaPerguntaId");

            migrationBuilder.AddForeignKey(
                name: "FK_Perguntas_Idiomas_IdiomaPerguntaId",
                table: "Perguntas",
                column: "IdiomaPerguntaId",
                principalTable: "Idiomas",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Perguntas_Idiomas_IdiomaPerguntaId",
                table: "Perguntas");

            migrationBuilder.DropIndex(
                name: "IX_Perguntas_IdiomaPerguntaId",
                table: "Perguntas");

            migrationBuilder.DropColumn(
                name: "IdiomaPerguntaId",
                table: "Perguntas");
        }
    }
}
