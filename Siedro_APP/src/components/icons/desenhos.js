export function estrela(cx, cy, raio, miolo = raio * 0.51) {
    const pontos = [];
    for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? raio : miolo;
        const a = (-90 + i * 36) * (Math.PI / 180);
        pontos.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    return `M${pontos.join(' L')} Z`;
}

const BALAO = 'M12 2.6 C17.1 2.6 21 6.2 21 10.9 C21 15.6 17.1 19.2 12 19.2 C10.9 19.2 9.9 19 9 18.7 '
    + 'L5.2 20.5 C4.8 20.7 4.4 20.3 4.5 19.9 L5.4 16.6 C3.9 15.1 3 13.1 3 10.9 C3 6.2 6.9 2.6 12 2.6 Z';

export const ILUSTRADOS = {
    xp: {
        corpo: [{ d: 'M13.6 2.6 L5.2 13.1 C4.9 13.5 5.2 14 5.7 14 H10.6 L9.6 20.2 C9.5 20.8 10.2 21.1 10.6 20.6 L18.8 10.4 C19.1 10 18.8 9.5 18.3 9.5 H13.4 L14.6 3.2 C14.7 2.6 14 2.2 13.6 2.6 Z' }],
        detalhes: [{ d: 'M13.3 4.3 L6.9 12.4 H10.2 L12.4 7.3 Z', cor: 'brilho' }],
    },
    estrela: {
        corpo: [{ d: estrela(12, 11.4, 8.8, 4.5) }],
        detalhes: [{ d: 'M12 3.6 L12 11.6 L4.6 9 L9.7 8.2 Z', cor: 'brilho', opacidade: 0.6 }],
    },
    trofeu: {
        corpo: [
            { d: 'M6.6 5.2 H4.9 C4.4 5.2 4 5.6 4.1 6.1 C4.4 8.4 5.5 10 7.3 10.6', traco: 1.9 },
            { d: 'M17.4 5.2 H19.1 C19.6 5.2 20 5.6 19.9 6.1 C19.6 8.4 18.5 10 16.7 10.6', traco: 1.9 },
            { d: 'M7 3.2 H17 C17.4 3.2 17.6 3.5 17.6 3.8 V8.6 C17.6 11.8 15.1 14.2 12 14.2 C8.9 14.2 6.4 11.8 6.4 8.6 V3.8 C6.4 3.5 6.6 3.2 7 3.2 Z' },
            { d: 'M10.7 13.8 H13.3 L13.7 17 H10.3 Z' },
            { d: 'M7.6 16.8 H16.4 C17.1 16.8 17.6 17.3 17.6 18 V20 H6.4 V18 C6.4 17.3 6.9 16.8 7.6 16.8 Z' },
        ],
        detalhes: [
            { d: 'M8.5 5 V8.4 C8.5 9.9 9.1 11.1 10.1 11.9', traco: 1.3, cor: 'brilho' },
            { d: estrela(12.6, 8.1, 2.5), cor: 'brilho' },
            { d: 'M7.6 18.4 H16.4', traco: 0.9, cor: 'brilho', opacidade: 0.7 },
        ],
    },
    medalha: {
        corpo: [
            { d: 'M6.6 2.4 H10.6 L13 8.6 H9 Z', cor: 'acento' },
            { d: 'M17.4 2.4 H13.4 L11 8.6 H15 Z', cor: 'acento' },
            { circulo: [12, 14.1, 6.4] },
        ],
        detalhes: [
            { circulo: [12, 14.1, 4.3], traco: 1.2, cor: 'brilho', opacidade: 0.85 },
            { d: estrela(12, 14.2, 2.4), cor: 'brilho' },
        ],
    },
    trilha: {
        corpo: [{ d: 'M3 6.4 C3 6 3.2 5.7 3.6 5.5 L8.6 3.6 L15.4 6 L20.4 4.1 C20.7 4 21 4.2 21 4.6 V17.6 C21 18 20.8 18.3 20.4 18.5 L15.4 20.4 L8.6 18 L3.6 19.9 C3.3 20 3 19.8 3 19.4 Z' }],
        detalhes: [
            { d: 'M8.6 3.6 L15.4 6 V20.4 L8.6 18 Z', cor: 'brilho', opacidade: 0.45 },
            { d: 'M5.8 16 C7.6 12.8 10.4 15.2 12.2 11.9 C13.3 9.9 14.6 9.4 16 9.5', traco: 1.5, cor: 'branco', tracejado: '0.1 2.5' },
            { circulo: [5.8, 16.1, 1.3], cor: 'branco' },
            { d: estrela(18, 9, 2.9), cor: 'acento' },
        ],
    },
    progresso: {
        antes: [{ circulo: [12, 11.6, 7.4], traco: 3.6, cor: 'brilho' }],
        corpo: [{ d: 'M12 4.2 A7.4 7.4 0 1 1 4.6 11.6', traco: 3.6 }],
        detalhes: [{ circulo: [12, 11.6, 2.2], cor: 'acento' }],
    },
    alvo: {
        corpo: [{ circulo: [12, 11.6, 8.8] }],
        detalhes: [
            { circulo: [12, 11.6, 6.2], cor: 'branco' },
            { circulo: [12, 11.6, 4] },
            { circulo: [12, 11.6, 1.9], cor: 'acento' },
            { d: 'M5.7 8 C6.6 6.4 8 5.2 9.7 4.6', traco: 1.3, cor: 'brilho', opacidade: 0.85 },
        ],
    },
    acerto: {
        corpo: [{ circulo: [12, 11.6, 9] }],
        detalhes: [
            { d: 'M7.7 11.8 L10.7 14.7 L16.3 8.8', traco: 2.6, cor: 'branco' },
            { d: 'M6.2 7.6 C7.2 6.1 8.6 5.1 10.2 4.7', traco: 1.3, cor: 'brilho', opacidade: 0.8 },
        ],
    },
    erro: {
        corpo: [{ circulo: [12, 11.6, 9] }],
        detalhes: [
            { d: 'M8.8 8.4 L15.2 14.8 M15.2 8.4 L8.8 14.8', traco: 2.6, cor: 'branco' },
            { d: 'M6.2 7.6 C7.2 6.1 8.6 5.1 10.2 4.7', traco: 1.3, cor: 'brilho', opacidade: 0.8 },
        ],
    },
    alerta: {
        corpo: [{ circulo: [12, 11.6, 9] }],
        detalhes: [
            { d: 'M12 7 V12.4', traco: 2.6, cor: 'branco' },
            { circulo: [12, 15.8, 1.4], cor: 'branco' },
        ],
    },
    info: {
        corpo: [{ circulo: [12, 11.6, 9] }],
        detalhes: [
            { circulo: [12, 7.6, 1.4], cor: 'branco' },
            { d: 'M12 10.8 V16', traco: 2.6, cor: 'branco' },
        ],
    },
    livro: {
        corpo: [
            { d: 'M2.8 5.6 C5.6 4.2 8.8 4.4 11.2 6.2 V19 C8.8 17.4 5.6 17.2 2.8 18.4 Z' },
            { d: 'M21.2 5.6 C18.4 4.2 15.2 4.4 12.8 6.2 V19 C15.2 17.4 18.4 17.2 21.2 18.4 Z' },
        ],
        detalhes: [
            { d: 'M5 8.6 C6.6 8 8 8.1 9.3 8.8 M5 11.6 C6.6 11 8 11.1 9.3 11.8 M5 14.6 C6.6 14 8 14.1 9.3 14.8', traco: 1.2, cor: 'brilho' },
            { d: 'M14.7 11.8 C16 11.1 17.4 11 19 11.6 M14.7 14.8 C16 14.1 17.4 14 19 14.6', traco: 1.2, cor: 'brilho' },
            { d: 'M15.4 5 V10 L16.6 9 L17.8 10 V4.8 C17 4.7 16.2 4.8 15.4 5 Z', cor: 'acento' },
        ],
    },
    idiomas: {
        corpo: [
            { d: 'M4.5 3 H13.5 C14.9 3 16 4.1 16 5.5 V10.5 C16 11.9 14.9 13 13.5 13 H8.2 L5.2 15.4 V13 H4.5 C3.1 13 2 11.9 2 10.5 V5.5 C2 4.1 3.1 3 4.5 3 Z' },
            { d: 'M10.5 9 H19.5 C20.9 9 22 10.1 22 11.5 V16.5 C22 17.9 20.9 19 19.5 19 H18.8 V21.2 L16 19 H10.5 C9.1 19 8 17.9 8 16.5 V11.5 C8 10.1 9.1 9 10.5 9 Z', cor: 'acento' },
        ],
        detalhes: [
            { d: 'M5.8 10.6 L8.2 5.2 L10.6 10.6 M6.7 8.8 H9.7', traco: 1.5, cor: 'branco' },
            { d: 'M11.4 13.2 H18.6 M11.4 15.8 H16', traco: 1.5, cor: 'branco' },
            { d: 'M17.4 10.9 L18.6 10.2', traco: 1.2, cor: 'branco' },
        ],
    },
    instalar: {
        corpo: [{ d: 'M8 2.4 H16 C17.3 2.4 18.3 3.4 18.3 4.7 V18.7 C18.3 20 17.3 21 16 21 H8 C6.7 21 5.7 20 5.7 18.7 V4.7 C5.7 3.4 6.7 2.4 8 2.4 Z' }],
        detalhes: [
            { d: 'M8.2 5.2 H15.8 V16.2 H8.2 Z', cor: 'brilho' },
            { d: 'M12 7.4 V13.2 M9.6 11 L12 13.4 L14.4 11', traco: 1.8 },
            { circulo: [12, 18.6, 0.9], cor: 'brilho' },
        ],
    },
    ajuda: {
        corpo: [{ d: BALAO }],
        detalhes: [
            { d: 'M9.5 8.7 C9.5 7.3 10.6 6.3 12 6.3 C13.4 6.3 14.5 7.3 14.5 8.6 C14.5 10.4 12 10.5 12 12.4', traco: 2, cor: 'branco' },
            { circulo: [12, 15.2, 1.2], cor: 'branco' },
        ],
    },
    conversa: {
        corpo: [{ d: BALAO }],
        detalhes: [
            { circulo: [8.4, 10.9, 1.35], cor: 'branco' },
            { circulo: [12, 10.9, 1.35], cor: 'branco' },
            { circulo: [15.6, 10.9, 1.35], cor: 'branco' },
        ],
    },
    escudo: {
        corpo: [{ d: 'M12 2.4 L19.2 5.1 C19.6 5.3 19.9 5.7 19.9 6.1 V11 C19.9 15.6 16.6 19.4 12.3 20.6 C12.1 20.7 11.9 20.7 11.7 20.6 C7.4 19.4 4.1 15.6 4.1 11 V6.1 C4.1 5.7 4.4 5.3 4.8 5.1 Z' }],
        detalhes: [
            { d: 'M12 4.3 L6 6.6 V11 C6 14.4 8.2 17.3 11.2 18.5 Z', cor: 'brilho', opacidade: 0.45 },
            { circulo: [12, 10.2, 2.1], cor: 'branco' },
            { d: 'M11.1 11.4 H12.9 L13.4 15 H10.6 Z', cor: 'branco' },
        ],
    },
    documento: {
        corpo: [{ d: 'M6.6 2.4 H14 L19.4 7.8 V18.8 C19.4 20 18.4 21 17.2 21 H6.6 C5.4 21 4.4 20 4.4 18.8 V4.6 C4.4 3.4 5.4 2.4 6.6 2.4 Z' }],
        detalhes: [
            { d: 'M14 2.4 V6.4 C14 7.2 14.6 7.8 15.4 7.8 H19.4 Z', cor: 'brilho' },
            { d: 'M7.6 11.2 H16.2 M7.6 14.2 H16.2 M7.6 17.2 H12.4', traco: 1.5, cor: 'branco' },
        ],
    },
    carta: {
        corpo: [{ d: 'M4.6 5 H19.4 C20.7 5 21.6 6 21.6 7.2 V16.8 C21.6 18 20.7 19 19.4 19 H4.6 C3.3 19 2.4 18 2.4 16.8 V7.2 C2.4 6 3.3 5 4.6 5 Z' }],
        detalhes: [
            { d: 'M3.6 17.8 L9.6 12.6 M20.4 17.8 L14.4 12.6', traco: 1.2, cor: 'brilho', opacidade: 0.8 },
            { d: 'M3.4 6.6 L11 12.4 C11.6 12.9 12.4 12.9 13 12.4 L20.6 6.6', traco: 1.8, cor: 'branco' },
        ],
    },
    chave: {
        corpo: [
            { circulo: [8.2, 9, 5.4] },
            { d: 'M11.6 12.4 L19.8 20.4', traco: 3.2 },
            { d: 'M16.3 17 L18.4 14.9 M18.6 19.3 L20.6 17.3', traco: 2.6 },
        ],
        detalhes: [
            { circulo: [7, 7.8, 1.7], cor: 'branco' },
            { d: 'M4.6 10.8 C4.2 9.4 4.5 8 5.3 6.9', traco: 1.2, cor: 'brilho', opacidade: 0.8 },
        ],
    },
    cadeado: {
        corpo: [
            { d: 'M8 10.5 V8 C8 5.8 9.8 4 12 4 C14.2 4 16 5.8 16 8 V10.5', traco: 2.6 },
            { d: 'M6.6 10 H17.4 C18.4 10 19.2 10.8 19.2 11.8 V18.6 C19.2 19.6 18.4 20.4 17.4 20.4 H6.6 C5.6 20.4 4.8 19.6 4.8 18.6 V11.8 C4.8 10.8 5.6 10 6.6 10 Z' },
        ],
        detalhes: [
            { circulo: [12, 14.2, 1.7], cor: 'branco' },
            { d: 'M12 15 V17.2', traco: 1.6, cor: 'branco' },
            { d: 'M6.8 12.4 V17.6', traco: 1.2, cor: 'brilho', opacidade: 0.8 },
        ],
    },
    podio: {
        corpo: [
            { d: 'M9.6 9.2 H14.4 C14.9 9.2 15.2 9.5 15.2 10 V20.6 H8.8 V10 C8.8 9.5 9.1 9.2 9.6 9.2 Z' },
            { d: 'M3.6 13 H8.8 V20.6 H2.8 V13.8 C2.8 13.3 3.1 13 3.6 13 Z', cor: 'lado' },
            { d: 'M15.2 15 H20.4 C20.9 15 21.2 15.3 21.2 15.8 V20.6 H15.2 Z', cor: 'lado' },
            { d: estrela(12, 4.6, 3.1), cor: 'acento' },
        ],
        detalhes: [
            { d: 'M10.2 11.4 H13.8', traco: 1.2, cor: 'brilho' },
            { d: 'M4.2 15.2 H7.4 M16.6 17.2 H19.8', traco: 1.1, cor: 'brilho', opacidade: 0.7 },
        ],
    },
    pata: {
        corpo: [
            { d: 'M12 11.2 C14.9 11.2 17.6 14.6 17.6 17 C17.6 18.9 16.2 19.8 14.7 19.8 C13.6 19.8 12.9 19.2 12 19.2 C11.1 19.2 10.4 19.8 9.3 19.8 C7.8 19.8 6.4 18.9 6.4 17 C6.4 14.6 9.1 11.2 12 11.2 Z' },
            { elipse: [5.6, 10.2, 1.9, 2.5, -22] },
            { elipse: [9.4, 5.9, 2, 2.6, -8] },
            { elipse: [14.6, 5.9, 2, 2.6, 8] },
            { elipse: [18.4, 10.2, 1.9, 2.5, 22] },
        ],
        detalhes: [
            { d: 'M9.4 14.6 C10.1 13.6 11 13.1 12 13', traco: 1.2, cor: 'brilho', opacidade: 0.85 },
        ],
    },
    degraus: {
        corpo: [{ d: 'M3 20.6 V16.4 H7.6 V12.2 H12.2 V8 H16.8 V3.8 H21 V20.6 Z' }],
        detalhes: [
            { d: 'M3.8 16.4 H7.6 M8.4 12.2 H12.2 M13 8 H16.8 M17.6 3.8 H20.2', traco: 1.2, cor: 'brilho' },
            { d: 'M3.8 11.4 L9 6.2 M5.8 6 H9.2 V9.4', traco: 1.8, cor: 'acento' },
        ],
    },
    som: {
        corpo: [
            { d: 'M3.8 9.4 C3.8 8.7 4.3 8.2 5 8.2 H7.9 L12.4 4.5 C13.1 3.9 14.1 4.4 14.1 5.3 V18.7 C14.1 19.6 13.1 20.1 12.4 19.5 L7.9 15.8 H5 C4.3 15.8 3.8 15.3 3.8 14.6 Z' },
            { d: 'M16.7 9.1 C17.7 10.9 17.7 13.1 16.7 14.9', traco: 2 },
            { d: 'M19.2 6.6 C21.2 9.8 21.2 14.2 19.2 17.4', traco: 2 },
        ],
        detalhes: [{ d: 'M5.6 10.1 H8.4 L12.3 6.9', traco: 1.3, cor: 'brilho' }],
    },
    lampada: {
        corpo: [
            { d: 'M12 2.6 C15.9 2.6 18.6 5.5 18.6 9.1 C18.6 11.4 17.5 13.1 16 14.4 C15.3 15 15 15.7 15 16.5 V16.8 H9 V16.5 C9 15.7 8.7 15 8 14.4 C6.5 13.1 5.4 11.4 5.4 9.1 C5.4 5.5 8.1 2.6 12 2.6 Z' },
            { d: 'M9.2 17.9 H14.8 V19.2 C14.8 20.3 13.9 21.2 12.8 21.2 H11.2 C10.1 21.2 9.2 20.3 9.2 19.2 Z', cor: 'neutro' },
        ],
        detalhes: [
            { d: 'M8.4 8.6 C8.6 6.7 9.9 5.4 11.7 5.2', traco: 1.6, cor: 'brilho' },
            { d: 'M10.2 11.6 C11.2 13 12.8 13 13.8 11.6', traco: 1.4, cor: 'lado' },
            { d: 'M9.6 19.3 H14.4', traco: 0.9, cor: 'branco', opacidade: 0.7 },
        ],
    },
    bandeira: {
        corpo: [
            { d: 'M5.6 3 V21', traco: 2.3, cor: 'neutro' },
            { d: 'M6.6 3.8 C9.2 2.7 11.1 4.9 13.6 4.2 C15.3 3.7 16.7 3.2 18.5 3.4 C19 3.5 19.2 4 18.9 4.4 L17 7.8 L19.1 11.5 C19.3 11.9 19.1 12.4 18.6 12.4 C16.8 12.3 15.5 12.9 13.7 13.3 C11.1 13.9 9.2 11.8 6.6 12.7 Z' },
        ],
        detalhes: [
            { d: 'M8.2 6.6 C10 6.1 11.4 7.4 13.4 7', traco: 1.3, cor: 'brilho' },
        ],
    },
    globo: {
        corpo: [{ circulo: [12, 11.6, 9] }],
        detalhes: [
            { d: 'M12 2.8 C9.8 5.2 8.8 8.3 8.8 11.6 C8.8 14.9 9.8 18 12 20.4 C14.2 18 15.2 14.9 15.2 11.6 C15.2 8.3 14.2 5.2 12 2.8 Z', traco: 1.4, cor: 'branco' },
            { d: 'M3.4 11.6 H20.6 M4.8 7.4 H19.2 M4.8 15.8 H19.2', traco: 1.4, cor: 'branco' },
        ],
    },
};

const TRACO = 2.6;

export const GLIFOS = {
    'seta-direita': [{ d: 'M5 12 H19 M13.5 6.5 L19 12 L13.5 17.5', traco: TRACO }],
    'seta-esquerda': [{ d: 'M19 12 H5 M10.5 6.5 L5 12 L10.5 17.5', traco: TRACO }],
    'chevron-direita': [{ d: 'M9.5 5.5 L16 12 L9.5 18.5', traco: TRACO }],
    'chevron-baixo': [{ d: 'M5.5 9.5 L12 16 L18.5 9.5', traco: TRACO }],
    fechar: [{ d: 'M6.5 6.5 L17.5 17.5 M17.5 6.5 L6.5 17.5', traco: TRACO }],
    check: [{ d: 'M5 12.6 L9.8 17.2 L19 7.4', traco: TRACO }],
    olho: [
        { d: 'M2.6 12 C4.9 7.6 8.2 5.4 12 5.4 C15.8 5.4 19.1 7.6 21.4 12 C19.1 16.4 15.8 18.6 12 18.6 C8.2 18.6 4.9 16.4 2.6 12 Z', traco: 2.1 },
        { circulo: [12, 12, 2.9] },
    ],
    'olho-fechado': [{ d: 'M3 10 C5.4 13.6 8.4 15.4 12 15.4 C15.6 15.4 18.6 13.6 21 10 M12 15.4 V18.6 M6.8 14.1 L5 16.5 M17.2 14.1 L19 16.5', traco: 2.1 }],
    externo: [{ d: 'M13.5 4.5 H19.5 V10.5 M19.5 4.5 L11.5 12.5 M17.5 14 V17.5 C17.5 18.6 16.6 19.5 15.5 19.5 H6.5 C5.4 19.5 4.5 18.6 4.5 17.5 V8.5 C4.5 7.4 5.4 6.5 6.5 6.5 H10', traco: 2.1 }],
    globo: [
        { circulo: [12, 12, 8.6], traco: 2 },
        { d: 'M12 3.4 C9.8 5.8 8.8 8.8 8.8 12 C8.8 15.2 9.8 18.2 12 20.6 C14.2 18.2 15.2 15.2 15.2 12 C15.2 8.8 14.2 5.8 12 3.4 Z M3.6 12 H20.4', traco: 1.8 },
    ],
    editar: [{ d: 'M14.4 5.6 L18.4 9.6 M4.8 19.2 L5.6 15.2 L15.6 5.2 C16.4 4.4 17.6 4.4 18.4 5.2 L18.8 5.6 C19.6 6.4 19.6 7.6 18.8 8.4 L8.8 18.4 Z', traco: 2.2 }],
    sair: [{ d: 'M10 4.5 H6.5 C5.4 4.5 4.5 5.4 4.5 6.5 V17.5 C4.5 18.6 5.4 19.5 6.5 19.5 H10 M15 8 L19 12 L15 16 M19 12 H9.5', traco: TRACO }],
    enviar: [{ d: 'M20.4 3.6 L3.9 10.3 C3.3 10.6 3.3 11.4 3.9 11.6 L9.4 14 L11.9 19.7 C12.1 20.3 12.9 20.3 13.2 19.7 Z M9.4 14 L20.4 3.6', traco: 2.1 }],
    recarregar: [{ d: 'M19.5 12 A7.5 7.5 0 1 1 17.3 6.7 M19.6 4.2 V8.8 H15', traco: TRACO }],
    jogar: [{ d: 'M8 5.2 C8 4.4 8.9 3.9 9.6 4.4 L18.8 10.8 C19.4 11.2 19.4 12.2 18.8 12.6 L9.6 19 C8.9 19.5 8 19 8 18.2 Z' }],
    pessoa: [
        { circulo: [12, 8.2, 3.7], traco: 2.2 },
        { d: 'M4.8 19.6 C5.6 15.9 8.5 13.8 12 13.8 C15.5 13.8 18.4 15.9 19.2 19.6', traco: 2.2 },
    ],
    carta: [
        { d: 'M4.6 5.5 H19.4 C20.5 5.5 21.2 6.3 21.2 7.3 V16.7 C21.2 17.7 20.5 18.5 19.4 18.5 H4.6 C3.5 18.5 2.8 17.7 2.8 16.7 V7.3 C2.8 6.3 3.5 5.5 4.6 5.5 Z', traco: 2.1 },
        { d: 'M3.8 7.2 L12 13 L20.2 7.2', traco: 2.1 },
    ],
    cadeado: [
        { d: 'M8 10.5 V8 C8 5.8 9.8 4 12 4 C14.2 4 16 5.8 16 8 V10.5', traco: 2.2 },
        { d: 'M6.8 10.5 H17.2 C18.2 10.5 19 11.3 19 12.3 V18.2 C19 19.2 18.2 20 17.2 20 H6.8 C5.8 20 5 19.2 5 18.2 V12.3 C5 11.3 5.8 10.5 6.8 10.5 Z', traco: 2.2 },
        { d: 'M12 14 V16.4', traco: 2.2 },
    ],
    camera: [
        { d: 'M4.5 8.4 C4.5 7.4 5.3 6.6 6.3 6.6 H8.2 L9.6 4.6 H14.4 L15.8 6.6 H17.7 C18.7 6.6 19.5 7.4 19.5 8.4 V17.4 C19.5 18.4 18.7 19.2 17.7 19.2 H6.3 C5.3 19.2 4.5 18.4 4.5 17.4 Z', traco: 2.2 },
        { circulo: [12, 12.8, 3.1], traco: 2.2 },
    ],
};

export const APELIDOS = {
    flash: 'xp',
    star: 'estrela',
    trophy: 'trofeu',
    ribbon: 'medalha',
    'checkmark-done': 'trilha',
    'pie-chart': 'progresso',
    locate: 'alvo',
    'checkmark-circle': 'acerto',
    'close-circle': 'erro',
    'alert-circle': 'alerta',
    'information-circle': 'info',
    book: 'livro',
    language: 'idiomas',
    download: 'instalar',
    'help-buoy': 'ajuda',
    chatbubbles: 'conversa',
    'shield-checkmark': 'escudo',
    'document-text': 'documento',
    mail: 'carta',
    key: 'chave',
    'lock-closed': 'cadeado',
    rocket: 'podio',
    sparkles: 'pata',
    'thumbs-up': 'estrela',
    construct: 'degraus',
    bulb: 'lampada',
    flag: 'bandeira',
    globe: 'globo',
    'globe-outline': 'globo',
    'arrow-forward': 'seta-direita',
    'arrow-back': 'seta-esquerda',
    'chevron-forward': 'chevron-direita',
    'chevron-down': 'chevron-baixo',
    close: 'fechar',
    checkmark: 'check',
    eye: 'olho',
    'eye-off': 'olho-fechado',
    'open-outline': 'externo',
    create: 'editar',
    'log-out': 'sair',
    'paper-plane': 'enviar',
    refresh: 'recarregar',
    play: 'jogar',
    person: 'pessoa',
};
