using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Siedro.Core.Migrations
{
    public partial class AddTraducoesConteudo : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TraducoesConteudo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Tipo = table.Column<int>(type: "int", nullable: false),
                    ConteudoId = table.Column<long>(type: "bigint", nullable: false),
                    CodigoIdioma = table.Column<string>(type: "varchar(10)", maxLength: 10, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Texto = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    GeradaPorIA = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(0)", precision: 0, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(0)", precision: 0, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TraducoesConteudo", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_TraducoesConteudo_Tipo_ConteudoId_CodigoIdioma",
                table: "TraducoesConteudo",
                columns: new[] { "Tipo", "ConteudoId", "CodigoIdioma" },
                unique: true);

            var alvos = new[] { "en", "es", "fr", "it", "de" };

            var idiomas = new (string Codigo, string[] Nomes)[]
            {
                ("en", new[] { "English", "Inglés", "Anglais", "Inglese", "Englisch" }),
                ("es", new[] { "Spanish", "Español", "Espagnol", "Spagnolo", "Spanisch" }),
                ("fr", new[] { "French", "Francés", "Français", "Francese", "Französisch" }),
                ("it", new[] { "Italian", "Italiano", "Italien", "Italiano", "Italienisch" }),
                ("de", new[] { "German", "Alemán", "Allemand", "Tedesco", "Deutsch" }),
                ("pt", new[] { "Portuguese", "Portugués", "Portugais", "Portoghese", "Portugiesisch" }),
            };

            var niveis = new (string NomePortugues, string[] Nomes)[]
            {
                ("Bronze", new[] { "Bronze", "Bronce", "Bronze", "Bronzo", "Bronze" }),
                ("Prata", new[] { "Silver", "Plata", "Argent", "Argento", "Silber" }),
                ("Ouro", new[] { "Gold", "Oro", "Or", "Oro", "Gold" }),
                ("Platina", new[] { "Platinum", "Platino", "Platine", "Platino", "Platin" }),
                ("Diamante", new[] { "Diamond", "Diamante", "Diamant", "Diamante", "Diamant" }),
                ("Mestre", new[] { "Master", "Maestro", "Maître", "Maestro", "Meister" }),
                ("Elite", new[] { "Elite", "Élite", "Élite", "Élite", "Elite" }),
                ("Lenda", new[] { "Legend", "Leyenda", "Légende", "Leggenda", "Legende" }),
                ("Supremo", new[] { "Supreme", "Supremo", "Suprême", "Supremo", "Erhaben" }),
                ("Imortal", new[] { "Immortal", "Inmortal", "Immortel", "Immortale", "Unsterblich" }),
            };

            foreach (var (codigo, nomes) in idiomas)
                for (var i = 0; i < alvos.Length; i++)
                    migrationBuilder.Sql(InserirTraducao(1, "Idiomas", $"CodigoIso = '{codigo}'", alvos[i], nomes[i]));

            foreach (var (nomePortugues, nomes) in niveis)
                for (var i = 0; i < alvos.Length; i++)
                    migrationBuilder.Sql(InserirTraducao(2, "Niveis", $"Nome = '{nomePortugues}'", alvos[i], nomes[i]));
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TraducoesConteudo");
        }

        private static string InserirTraducao(int tipo, string tabela, string filtro, string codigoIdioma, string texto) =>
            $@"INSERT IGNORE INTO TraducoesConteudo (Tipo, ConteudoId, CodigoIdioma, Texto, GeradaPorIA, CreatedAt, UpdatedAt)
               SELECT {tipo}, Id, '{codigoIdioma}', '{texto.Replace("'", "''")}', 0, UTC_TIMESTAMP(), UTC_TIMESTAMP()
               FROM {tabela} WHERE {filtro};";
    }
}
