import React, { useMemo } from 'react';
import Svg, { Defs, LinearGradient, Stop, Rect, Ellipse, Circle, Path, G } from 'react-native-svg';
import { aleatorio, tracado } from './layoutMapa';
import { colors } from '../../constants/theme';

function brilho(x, y, r) {
    const m = r * 0.28;
    return `M ${x} ${y - r} L ${x + m} ${y - m} L ${x + r} ${y} L ${x + m} ${y + m} L ${x} ${y + r} L ${x - m} ${y + m} L ${x - r} ${y} L ${x - m} ${y - m} Z`;
}

function ladoLivre(fases, y, largura) {
    let maisPerto = fases[0];
    fases.forEach((f) => { if (Math.abs(f.y - y) < Math.abs(maisPerto.y - y)) maisPerto = f; });
    return maisPerto && maisPerto.x > largura / 2 ? 'esquerda' : 'direita';
}

export function Faixas({ mapa }) {
    const { mundos, largura, altura } = mapa;
    return (
        <Svg width={largura} height={altura} pointerEvents="none">
            <Defs>
                {mundos.map((m) => (
                    <LinearGradient key={m.indice} id={`mundo${m.indice}`} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={m.nivel?.corHex || colors.orbSoft} stopOpacity={0.24} />
                        <Stop offset="0.55" stopColor={colors.orbSoft} stopOpacity={0.1} />
                        <Stop offset="1" stopColor={colors.skyBottom} stopOpacity={0} />
                    </LinearGradient>
                ))}
            </Defs>
            {mundos.map((m) => (
                <Rect key={m.indice} x={0} y={m.topo} width={largura} height={m.base - m.topo} fill={`url(#mundo${m.indice})`} rx={40} />
            ))}
        </Svg>
    );
}

export function Ilhas({ mapa, mundo }) {
    const { fases, largura } = mapa;
    const altura = mundo.base - mundo.topo;
    const ilhas = useMemo(() => {
        const rnd = aleatorio(mundo.indice + 7);
        const doMundo = fases.filter((f) => f.mundo === mundo.indice);
        return [0.32, 0.74].map((frac, k) => {
            const y = altura * frac;
            const lado = ladoLivre(doMundo.length ? doMundo : fases, mundo.topo + y, largura);
            const x = lado === 'esquerda' ? largura * (0.07 + rnd() * 0.08) : largura * (0.85 + rnd() * 0.08);
            return { chave: k, x, y, r: 40 + rnd() * 22, cor: mundo.nivel?.corHex || colors.orbSoft };
        });
    }, [mundo, fases, largura, altura]);

    return (
        <Svg width={largura} height={altura} pointerEvents="none">
            {ilhas.map((ilha) => (
                <G key={ilha.chave}>
                    <Ellipse cx={ilha.x} cy={ilha.y + ilha.r * 0.45} rx={ilha.r * 0.72} ry={ilha.r * 0.42} fill={ilha.cor} fillOpacity={0.3} />
                    <Ellipse cx={ilha.x} cy={ilha.y + ilha.r * 0.18} rx={ilha.r} ry={ilha.r * 0.36} fill={ilha.cor} fillOpacity={0.4} />
                    <Ellipse cx={ilha.x} cy={ilha.y} rx={ilha.r} ry={ilha.r * 0.34} fill="#FFFFFF" fillOpacity={0.9} />
                    <Circle cx={ilha.x - ilha.r * 0.3} cy={ilha.y - ilha.r * 0.2} r={ilha.r * 0.2} fill={colors.orbSky} fillOpacity={0.55} />
                    <Circle cx={ilha.x + ilha.r * 0.15} cy={ilha.y - ilha.r * 0.28} r={ilha.r * 0.26} fill={colors.orbBlue} fillOpacity={0.4} />
                </G>
            ))}
        </Svg>
    );
}

export function Nuvens({ mapa, mundo }) {
    const { fases, largura } = mapa;
    const altura = mundo.base - mundo.topo;
    const enfeites = useMemo(() => {
        const rnd = aleatorio(mundo.indice + 31);
        const doMundo = fases.filter((f) => f.mundo === mundo.indice);
        return [0.16, 0.52, 0.9].map((frac, k) => {
            const y = altura * frac;
            const lado = ladoLivre(doMundo.length ? doMundo : fases, mundo.topo + y + 40, largura);
            const x = lado === 'esquerda' ? largura * (0.07 + rnd() * 0.12) : largura * (0.8 + rnd() * 0.12);
            return { chave: k, tipo: k === 1 ? 'brilho' : 'nuvem', x, y, s: 0.8 + rnd() * 0.45 };
        });
    }, [mundo, fases, largura, altura]);

    return (
        <Svg width={largura} height={altura} pointerEvents="none">
            {enfeites.map((e) => (e.tipo === 'nuvem' ? (
                <G key={e.chave} opacity={0.92}>
                    <Ellipse cx={e.x} cy={e.y + 10 * e.s} rx={34 * e.s} ry={12 * e.s} fill="#FFFFFF" />
                    <Circle cx={e.x - 14 * e.s} cy={e.y + 2 * e.s} r={14 * e.s} fill="#FFFFFF" />
                    <Circle cx={e.x + 8 * e.s} cy={e.y - 4 * e.s} r={18 * e.s} fill="#FFFFFF" />
                </G>
            ) : (
                <G key={e.chave}>
                    <Path d={brilho(e.x, e.y, 11 * e.s)} fill={colors.gold} fillOpacity={0.95} />
                    <Path d={brilho(e.x + 22 * e.s, e.y + 18 * e.s, 6 * e.s)} fill={colors.orbSky} fillOpacity={0.95} />
                </G>
            )))}
        </Svg>
    );
}

export function Estrada({ mapa, indiceAtual }) {
    const { fases, largura, altura, mundos } = mapa;
    const pontos = useMemo(
        () => (mundos.length ? [{ x: largura / 2, y: mundos[0].yPortal + 20 }, ...fases] : fases),
        [fases, mundos, largura],
    );
    const caminho = useMemo(() => tracado(pontos), [pontos]);
    const percorrido = useMemo(
        () => (indiceAtual > 0 ? tracado(pontos.slice(0, indiceAtual + 2)) : ''),
        [pontos, indiceAtual],
    );

    return (
        <Svg width={largura} height={altura} pointerEvents="none">
            <Path d={caminho} stroke="#93AED6" strokeOpacity={0.55} strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(0, 9)" />
            <Path d={caminho} stroke="#FFFFFF" strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Path d={caminho} stroke="#E6EFFC" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {percorrido ? (
                <Path d={percorrido} stroke="#9CC2FF" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : null}
            <Path d={caminho} stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={4} strokeDasharray="1 16" fill="none" strokeLinecap="round" />
        </Svg>
    );
}
