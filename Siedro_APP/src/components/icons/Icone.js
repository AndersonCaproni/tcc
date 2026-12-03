import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path, Circle, Ellipse } from 'react-native-svg';
import { ILUSTRADOS, GLIFOS, APELIDOS } from './desenhos';
import { colors } from '../../constants/theme';

export const TONS = {
    blue: { face: '#2F7BFF', lado: '#0047B8', brilho: '#BFD6FF', acento: colors.gold, fundo: '#E4EEFF', fundoLado: '#C6D9FB' },
    sky: { face: '#22B8E6', lado: '#0E7FAE', brilho: '#CBF1FD', acento: colors.gold, fundo: '#DDF4FD', fundoLado: '#BDE5F5' },
    green: { face: '#21A85E', lado: '#16733F', brilho: '#BFF0D3', acento: colors.gold, fundo: '#E2F6EA', fundoLado: '#C1E7CF' },
    gold: { face: '#FFC23C', lado: '#D99A12', brilho: '#FFF1C4', acento: '#2F7BFF', fundo: '#FFF4DA', fundoLado: '#F5DDA2', contorno: '#E3A417' },
    red: { face: '#EF4F55', lado: '#B3262C', brilho: '#FFD4D6', acento: colors.gold, fundo: '#FFE8E9', fundoLado: '#F6C7CA' },
    navy: { face: '#2B3F7A', lado: '#16224A', brilho: '#C9D3F0', acento: colors.gold, fundo: '#E3E8F5', fundoLado: '#C7CFE5' },
    locked: { face: '#C6D3E8', lado: '#9FB1CE', brilho: '#E8EFF9', acento: '#B5C4DC', fundo: '#EDF2F9', fundoLado: '#D5DEEC' },
    white: { face: 'rgba(255,255,255,0.96)', lado: 'rgba(8,22,56,0.22)', brilho: 'rgba(255,255,255,0.6)', acento: 'rgba(255,255,255,0.8)', fundo: 'transparent', fundoLado: 'transparent' },
};

const NEUTRO = '#7D8BA8';

function cor(papel, paleta) {
    if (!papel) return paleta.face;
    if (papel === 'branco') return '#FFFFFF';
    if (papel === 'neutro') return NEUTRO;
    return paleta[papel] || paleta.face;
}

function Forma({ f, preenchimento, contorno, arredondar = 1.1, peso }) {
    const opacidade = f.opacidade ?? 1;
    if (f.circulo) {
        const [cx, cy, r] = f.circulo;
        return f.traco
            ? <Circle cx={cx} cy={cy} r={r} fill="none" stroke={preenchimento} strokeWidth={peso ?? f.traco} opacity={opacidade} />
            : <Circle cx={cx} cy={cy} r={r} fill={preenchimento} opacity={opacidade} />;
    }
    if (f.elipse) {
        const [cx, cy, rx, ry, rot = 0] = f.elipse;
        return <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={preenchimento} transform={`rotate(${rot} ${cx} ${cy})`} opacity={opacidade} />;
    }
    if (f.traco) {
        return (
            <Path d={f.d} fill="none" stroke={preenchimento} strokeWidth={peso ?? f.traco} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={f.tracejado} opacity={opacidade} />
        );
    }
    return <Path d={f.d} fill={preenchimento} stroke={contorno || preenchimento} strokeWidth={arredondar} strokeLinejoin="round" opacity={opacidade} />;
}

export default function Icone({ name, size = 24, color = colors.ink, tone, weight, style }) {
    const nome = APELIDOS[name] || name;
    const ilustrado = ILUSTRADOS[nome];
    const glifo = GLIFOS[nome];
    if (!ilustrado && !glifo) return <View style={[{ width: size, height: size }, style]} />;

    let conteudo;
    if (tone && ilustrado) {
        const p = TONS[tone] || TONS.blue;
        conteudo = (
            <>
                {(ilustrado.antes || []).map((f, i) => <Forma key={`a${i}`} f={f} preenchimento={cor(f.cor, p)} />)}
                <G transform="translate(0 1.5)">
                    {ilustrado.corpo.map((f, i) => <Forma key={`l${i}`} f={f} preenchimento={p.lado} />)}
                </G>
                {ilustrado.corpo.map((f, i) => (
                    <Forma key={`c${i}`} f={f} preenchimento={cor(f.cor, p)} contorno={!f.cor ? p.contorno : undefined} />
                ))}
                {(ilustrado.detalhes || []).map((f, i) => <Forma key={`d${i}`} f={f} preenchimento={cor(f.cor, p)} />)}
            </>
        );
    } else {
        const tinta = tone ? (TONS[tone] || TONS.blue).lado : color;
        const formas = glifo || ilustrado.corpo;
        conteudo = formas.map((f, i) => <Forma key={i} f={f} preenchimento={tinta} peso={weight} />);
    }

    return (
        <View style={[{ width: size, height: size, flexShrink: 0 }, style]} accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none">
            <Svg width={size} height={size} viewBox="0 0 24 24">{conteudo}</Svg>
        </View>
    );
}
