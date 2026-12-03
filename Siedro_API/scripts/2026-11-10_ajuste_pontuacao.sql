-- =============================================================================
-- Ajuste das regras de pontuação e de nível do Siedro (10/11/2026)
-- Banco: MariaDB 11.8 (também roda em MySQL 8).
--
-- Regras depois deste ajuste (API: AvaliacaoFaseApplication e ProgressaoNivelApplication):
--   * Toda fase tem 5 perguntas, e cada pergunta vale 10 x a dificuldade do nível
--     (Bronze 10, Prata 20, ..., Imortal 100). Uma fase vale no máximo 50 x dificuldade.
--   * A fase é aprovada com 60% (3 de 5). Estrelas: 3 com 5/5, 2 com 4/5, 1 com 3/5.
--   * XP: só a melhora sobre a melhor nota da fase entra no perfil. A pontuação no idioma
--     é a soma das melhores notas das fases do idioma; a total, a soma de todos os idiomas.
--   * O estudante chega ao nível N quando aprovou todas as fases dos níveis anteriores
--     (a última de cada nível é a fase-troféu do mapa) e tem a pontuação mínima de N.
--   * Pontuação mínima de N = a menor soma possível de quem passou em todas as fases
--     anteriores com 3 acertos: 5 fases x 3 acertos x 10 x (1 + 2 + ... + (N-1))
--     = 75 x N x (N - 1).
--
-- A parte 1 pode rodar a qualquer momento. A parte 2 deve rodar logo depois de publicar
-- a API nova: a API antiga sobe de nível só pela pontuação e soma cada tentativa de novo.
-- As duas partes podem rodar mais de uma vez sem efeito extra.
-- =============================================================================


-- ----------------------------------------------------------------------------
-- PARTE 1: estrutura das fases
-- ----------------------------------------------------------------------------
START TRANSACTION;

-- 1.1 Fases duplicadas: o francês tinha as 50 fases cadastradas duas vezes (ids 151 a 200
-- e 201 a 250, criadas com 25 segundos de diferença), e o mapa mostrava cada fase em dobro.
-- A cópia mais nova sai por exclusão lógica, só se não tiver perguntas nem progresso.
UPDATE Fases f
JOIN Fases o
  ON o.IdiomaId = f.IdiomaId AND o.NivelId = f.NivelId AND o.Ordem = f.Ordem
 AND o.Id < f.Id AND o.DeletedAt IS NULL
SET f.DeletedAt = UTC_TIMESTAMP(), f.UpdatedAt = UTC_TIMESTAMP()
WHERE f.DeletedAt IS NULL
  AND NOT EXISTS (SELECT 1 FROM UsuariosFases uf WHERE uf.FaseId = f.Id)
  AND NOT EXISTS (SELECT 1 FROM Perguntas p WHERE p.FaseId = f.Id);

-- 1.2 Cinco perguntas em toda fase. Antes variava de 4 a 7 sem padrão (a fase-troféu
-- chegava a ter 4), e a nota para passar mudava de 60% para até 75% conforme a fase.
UPDATE Fases
SET QtdPerguntas = 5, UpdatedAt = UTC_TIMESTAMP()
WHERE DeletedAt IS NULL AND QtdPerguntas <> 5;

-- 1.3 Melhores notas feitas em fases de 6 ou 7 perguntas passam do máximo de uma fase de
-- 5: ficam no máximo (vale como gabarito, 3 estrelas).
UPDATE UsuariosFases uf
JOIN Fases f ON f.Id = uf.FaseId
JOIN Niveis n ON n.Id = f.NivelId
SET uf.MelhorPontuacao = 5 * 10 * n.Dificuldade, uf.UpdatedAt = UTC_TIMESTAMP()
WHERE uf.MelhorPontuacao > 5 * 10 * n.Dificuldade;

COMMIT;


-- ----------------------------------------------------------------------------
-- PARTE 2: níveis e pontuação dos estudantes (depois de publicar a API nova)
-- ----------------------------------------------------------------------------
START TRANSACTION;

-- 2.1 Pontuação mínima de cada nível: 75 x N x (N - 1).
-- Bronze 0, Prata 150, Ouro 450, Platina 900, Diamante 1500, Mestre 2250,
-- Elite 3150, Lenda 4200, Supremo 5400, Imortal 6750.
-- Antes: 0, 200, 660, 6000, 10000, 15000, 21000, 28000, 36000, 45000. A trilha inteira dá no
-- máximo 13750 pontos, então de Platina em diante só se chegava repetindo fases.
UPDATE Niveis
SET PontuacaoMinima = 75 * Ordem * (Ordem - 1), UpdatedAt = UTC_TIMESTAMP()
WHERE DeletedAt IS NULL AND PontuacaoMinima <> 75 * Ordem * (Ordem - 1);

-- 2.2 Pontuação em cada idioma = soma das melhores notas nas fases do idioma.
UPDATE UsuariosNiveisIdiomas uni
LEFT JOIN (
    SELECT uf.UsuarioId, f.IdiomaId, SUM(uf.MelhorPontuacao) AS total
    FROM UsuariosFases uf
    JOIN Fases f ON f.Id = uf.FaseId
    WHERE f.DeletedAt IS NULL
    GROUP BY uf.UsuarioId, f.IdiomaId
) s ON s.UsuarioId = uni.UsuarioId AND s.IdiomaId = uni.IdiomaId
SET uni.Pontuacao = COALESCE(s.total, 0), uni.UpdatedAt = UTC_TIMESTAMP()
WHERE uni.DeletedAt IS NULL AND uni.Pontuacao <> COALESCE(s.total, 0);

-- 2.3 Pontuação total = soma das melhores notas em todos os idiomas.
UPDATE Usuarios u
LEFT JOIN (
    SELECT uf.UsuarioId, SUM(uf.MelhorPontuacao) AS total
    FROM UsuariosFases uf
    JOIN Fases f ON f.Id = uf.FaseId
    WHERE f.DeletedAt IS NULL
    GROUP BY uf.UsuarioId
) s ON s.UsuarioId = u.Id
SET u.PontuacaoTotal = COALESCE(s.total, 0), u.UpdatedAt = UTC_TIMESTAMP()
WHERE u.PontuacaoTotal <> COALESCE(s.total, 0);

-- 2.4 Nível em cada idioma: o mais alto cujo mundo existe no idioma, com todas as fases
-- dos níveis anteriores aprovadas (Status 2) e a pontuação mínima alcançada.
UPDATE UsuariosNiveisIdiomas uni
SET uni.NivelId = (
    SELECT n.Id
    FROM Niveis n
    WHERE n.DeletedAt IS NULL
      AND n.PontuacaoMinima <= uni.Pontuacao
      AND EXISTS (SELECT 1 FROM Fases f
                  WHERE f.NivelId = n.Id AND f.IdiomaId = uni.IdiomaId AND f.DeletedAt IS NULL)
      AND NOT EXISTS (
          SELECT 1
          FROM Fases f
          JOIN Niveis nf ON nf.Id = f.NivelId
          LEFT JOIN UsuariosFases uf
            ON uf.FaseId = f.Id AND uf.UsuarioId = uni.UsuarioId AND uf.Status = 2
          WHERE f.IdiomaId = uni.IdiomaId AND f.DeletedAt IS NULL
            AND nf.Ordem < n.Ordem AND uf.Id IS NULL)
    ORDER BY n.Ordem DESC
    LIMIT 1)
WHERE uni.DeletedAt IS NULL
  AND EXISTS (SELECT 1 FROM Fases f WHERE f.IdiomaId = uni.IdiomaId AND f.DeletedAt IS NULL);

COMMIT;


-- ----------------------------------------------------------------------------
-- Conferência (só leitura)
-- ----------------------------------------------------------------------------
SELECT Ordem, Nome, Dificuldade, PontuacaoMinima FROM Niveis WHERE DeletedAt IS NULL ORDER BY Ordem;

SELECT i.Nome AS idioma, COUNT(*) AS fases, MIN(f.QtdPerguntas) AS min_perguntas, MAX(f.QtdPerguntas) AS max_perguntas
FROM Fases f JOIN Idiomas i ON i.Id = f.IdiomaId
WHERE f.DeletedAt IS NULL
GROUP BY i.Nome ORDER BY i.Nome;

SELECT uni.UsuarioId, i.CodigoIso AS idioma, n.Nome AS nivel, uni.Pontuacao
FROM UsuariosNiveisIdiomas uni
JOIN Idiomas i ON i.Id = uni.IdiomaId
JOIN Niveis n ON n.Id = uni.NivelId
WHERE uni.DeletedAt IS NULL AND uni.Pontuacao > 0
ORDER BY uni.UsuarioId, i.CodigoIso;
