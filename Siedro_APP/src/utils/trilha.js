export function resumoTrilha(roadmap = []) {
    const concluidas = roadmap.filter((f) => f.status === 'done').length;
    return { concluidas, total: roadmap.length, ativa: roadmap.find((f) => f.status === 'active') || null };
}

export function agruparPorNivel(roadmap = [], niveis = []) {
    const grupos = [];
    roadmap.forEach((fase) => {
        let grupo = grupos[grupos.length - 1];
        if (!grupo || grupo.ordem !== fase.level) {
            grupo = { ordem: fase.level, nivel: niveis.find((n) => n.ordem === fase.level) || null, fases: [] };
            grupos.push(grupo);
        }
        grupo.fases.push(fase);
    });
    return grupos.map((g) => ({ ...g, concluidas: g.fases.filter((f) => f.status === 'done').length, total: g.fases.length }));
}

export function posicaoNoNivel(roadmap = [], fase) {
    if (!fase) return null;
    const doNivel = roadmap.filter((f) => f.level === fase.level);
    return {
        indice: doNivel.findIndex((f) => f.id === fase.id) + 1,
        total: doNivel.length,
        concluidas: doNivel.filter((f) => f.status === 'done').length,
    };
}
