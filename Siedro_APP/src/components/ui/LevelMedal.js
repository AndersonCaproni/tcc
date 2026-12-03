import React from 'react';
import { View, StyleSheet } from 'react-native';
import Icone from '../icons/Icone';

export function escurecer(hex, fator = 0.75) {
    const h = (hex || '#9FB0C9').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    const r = Math.round(((n >> 16) & 255) * fator);
    const g = Math.round(((n >> 8) & 255) * fator);
    const b = Math.round((n & 255) * fator);
    return `rgb(${r},${g},${b})`;
}

export default function LevelMedal({ color, size = 40, icon = 'medalha', style }) {
    const degrau = Math.max(3, Math.round(size * 0.1));
    return (
        <View accessible={false} style={[{ width: size, height: size + degrau }, style]}>
            <View style={[styles.camada, { top: degrau, width: size, height: size, borderRadius: size / 2, backgroundColor: escurecer(color) }]} />
            <View style={[styles.camada, styles.centro, { width: size, height: size, borderRadius: size / 2, backgroundColor: color || '#C9D6E8' }]}>
                <Icone name={icon} size={size * 0.5} color="rgba(255,255,255,0.95)" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    camada: { position: 'absolute', left: 0, top: 0 },
    centro: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.55)' },
});
