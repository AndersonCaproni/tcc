export const SENHA_MINIMA = 6;

export const CODIGO_TAMANHO = 6;
export const REENVIO_PADRAO_SEGUNDOS = 60;

export function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}

export function nomeValido(nome) {
    const n = (nome || '').trim();
    return n.length >= 2 && n.length <= 120;
}
