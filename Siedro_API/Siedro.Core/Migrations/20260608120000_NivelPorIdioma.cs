using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Siedro.Core.Migrations
{
    public partial class NivelPorIdioma : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "UsuariosNiveisIdiomas",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UsuarioId = table.Column<long>(type: "bigint", nullable: false),
                    IdiomaId = table.Column<long>(type: "bigint", nullable: false),
                    NivelId = table.Column<long>(type: "bigint", nullable: false),
                    Pontuacao = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(0)", precision: 0, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(0)", precision: 0, nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime(0)", precision: 0, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UsuariosNiveisIdiomas", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UsuariosNiveisIdiomas_Idiomas_IdiomaId",
                        column: x => x.IdiomaId,
                        principalTable: "Idiomas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_UsuariosNiveisIdiomas_Niveis_NivelId",
                        column: x => x.NivelId,
                        principalTable: "Niveis",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_UsuariosNiveisIdiomas_Usuarios_UsuarioId",
                        column: x => x.UsuarioId,
                        principalTable: "Usuarios",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_UsuariosNiveisIdiomas_IdiomaId",
                table: "UsuariosNiveisIdiomas",
                column: "IdiomaId");

            migrationBuilder.CreateIndex(
                name: "IX_UsuariosNiveisIdiomas_NivelId",
                table: "UsuariosNiveisIdiomas",
                column: "NivelId");

            migrationBuilder.CreateIndex(
                name: "IX_UsuariosNiveisIdiomas_UsuarioId_IdiomaId",
                table: "UsuariosNiveisIdiomas",
                columns: new[] { "UsuarioId", "IdiomaId" },
                unique: true);

            migrationBuilder.Sql(@"
                INSERT INTO `UsuariosNiveisIdiomas`
                    (`UsuarioId`, `IdiomaId`, `NivelId`, `Pontuacao`, `CreatedAt`, `UpdatedAt`)
                SELECT
                    u.`Id`,
                    f.`IdiomaId`,
                    u.`NivelId`,
                    COALESCE(SUM(uf.`MelhorPontuacao`), 0),
                    UTC_TIMESTAMP(),
                    UTC_TIMESTAMP()
                FROM `Usuarios` u
                INNER JOIN `UsuariosFases` uf ON uf.`UsuarioId` = u.`Id`
                INNER JOIN `Fases` f ON f.`Id` = uf.`FaseId`
                WHERE u.`DeletedAt` IS NULL
                GROUP BY u.`Id`, f.`IdiomaId`, u.`NivelId`;
            ");

            migrationBuilder.DropForeignKey(
                name: "FK_Usuarios_Niveis_NivelId",
                table: "Usuarios");

            migrationBuilder.DropIndex(
                name: "IX_Usuarios_NivelId",
                table: "Usuarios");

            migrationBuilder.DropColumn(
                name: "NivelId",
                table: "Usuarios");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "NivelId",
                table: "Usuarios",
                type: "bigint",
                nullable: false,
                defaultValue: 1L);

            migrationBuilder.Sql(@"
                UPDATE `Usuarios` u
                INNER JOIN (
                    SELECT t.`UsuarioId`, t.`NivelId`
                    FROM `UsuariosNiveisIdiomas` t
                    INNER JOIN (
                        SELECT `UsuarioId`, MAX(`Pontuacao`) AS MaxPontuacao
                        FROM `UsuariosNiveisIdiomas`
                        GROUP BY `UsuarioId`
                    ) m ON m.`UsuarioId` = t.`UsuarioId` AND m.`MaxPontuacao` = t.`Pontuacao`
                    GROUP BY t.`UsuarioId`, t.`NivelId`
                ) x ON x.`UsuarioId` = u.`Id`
                SET u.`NivelId` = x.`NivelId`;
            ");

            migrationBuilder.DropTable(
                name: "UsuariosNiveisIdiomas");

            migrationBuilder.CreateIndex(
                name: "IX_Usuarios_NivelId",
                table: "Usuarios",
                column: "NivelId");

            migrationBuilder.AddForeignKey(
                name: "FK_Usuarios_Niveis_NivelId",
                table: "Usuarios",
                column: "NivelId",
                principalTable: "Niveis",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
