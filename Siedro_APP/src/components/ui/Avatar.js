import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Icone from '../icons/Icone';
import AppText from './AppText';
import { colors, fonts } from '../../constants/theme';

const TONS = [
    ['#DCE9FF', '#1F4FA8'], ['#DDF4FD', '#0E6F99'], ['#E2F6EA', '#1F6B40'],
    ['#FFF0D6', '#8A5300'], ['#FFE4EA', '#A1304D'], ['#E3E8F5', '#24376B'],
];

function iniciais(nome) {
    const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '';
    return ((partes[0][0] || '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

function tom(nome) {
    let hash = 0;
    for (const c of nome || '') hash = (hash * 31 + c.charCodeAt(0)) | 0;
    return TONS[Math.abs(hash) % TONS.length];
}

export default function Avatar({ uri, name, size = 44, ring, style }) {
    const dim = { width: size, height: size, borderRadius: size / 2 };
    const [fundo, texto] = tom(name);
    const letras = iniciais(name);
    const miolo = uri ? (
        <Image source={{ uri }} style={[dim, styles.foto]} accessibilityIgnoresInvertColors />
    ) : (
        <View style={[dim, styles.centro, { backgroundColor: fundo }]}>
            {letras ? (
                <AppText style={{ color: texto, fontFamily: fonts[900], fontSize: size * 0.38, lineHeight: size * 0.46 }}>{letras}</AppText>
            ) : (
                <Icone name="pessoa" size={size * 0.5} color={texto} />
            )}
        </View>
    );

    if (!ring) return <View style={style} accessible={false}>{miolo}</View>;
    const aro = Math.max(3, Math.round(size * 0.07));
    return (
        <View accessible={false} style={[styles.centro, { width: size + aro * 2 + 4, height: size + aro * 2 + 4, borderRadius: size, borderWidth: aro, borderColor: ring, backgroundColor: colors.tile }, style]}>
            {miolo}
        </View>
    );
}

const styles = StyleSheet.create({
    foto: { backgroundColor: '#E5ECF6' },
    centro: { alignItems: 'center', justifyContent: 'center' },
});
