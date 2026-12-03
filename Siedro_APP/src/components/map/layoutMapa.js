export const LINHA = 172;
export const PORTAL = 176;
export const MARGEM_TOPO = 24;
export const FIM = 220;
export const FOLGA_CHEFE = 44;

function xDaFase(indiceGlobal, largura) {
    const amplitude = Math.min(largura * 0.27, 130);
    return largura / 2 + amplitude * Math.sin(indiceGlobal * 0.9 + 0.4);
}

export function calcularMapa(grupos, largura) {
    let y = MARGEM_TOPO;
    let indiceGlobal = 0;
    const mundos = [];
    const fases = [];

    grupos.forEach((grupo, gi) => {
        const topo = y;
        const yPortal = y + PORTAL / 2;
        y += PORTAL;
        grupo.fases.forEach((fase, fi) => {
            const cy = y + LINHA / 2;
            fases.push({
                ...fase,
                x: xDaFase(indiceGlobal, largura),
                y: cy,
                indiceGlobal,
                indiceNoMundo: fi,
                mundo: gi,
                chefe: fi === grupo.fases.length - 1,
            });
            indiceGlobal += 1;
            y += LINHA;
        });
        y += FOLGA_CHEFE;
        mundos.push({ ...grupo, indice: gi, topo, base: y, yPortal });
    });

    return { fases, mundos, altura: y + FIM, largura };
}

export function tracado(pontos) {
    if (pontos.length === 0) return '';
    let d = `M ${pontos[0].x} ${pontos[0].y}`;
    for (let i = 1; i < pontos.length; i++) {
        const a = pontos[i - 1];
        const b = pontos[i];
        const dy = b.y - a.y;
        d += ` C ${a.x} ${a.y + dy * 0.55}, ${b.x} ${b.y - dy * 0.55}, ${b.x} ${b.y}`;
    }
    return d;
}

export function estrelasPorRazao(razao) {
    if (razao >= 0.999) return 3;
    if (razao >= 0.8) return 2;
    return 1;
}

export function estrelasDaFase(fase, dificuldade = 1) {
    if (fase.status !== 'done') return 0;
    const maximo = fase.pontuacaoMaxima > 0 ? fase.pontuacaoMaxima : 5 * 10 * Math.max(1, dificuldade);
    return estrelasPorRazao((fase.melhorPontuacao || 0) / maximo);
}

export function aleatorio(semente) {
    let s = semente * 9301 + 49297;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}
