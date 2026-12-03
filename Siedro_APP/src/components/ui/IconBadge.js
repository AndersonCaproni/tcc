import React from 'react';
import { View } from 'react-native';
import Icone, { TONS } from '../icons/Icone';

export default function IconBadge({ name, tone = 'blue', size = 36, style }) {
    const p = TONS[tone] || TONS.blue;
    const degrau = Math.max(2, Math.round(size * 0.08));
    const raio = size * 0.32;
    return (
        <View style={[{ width: size, height: size + degrau }, style]} accessible={false}>
            <View style={{ position: 'absolute', top: degrau, left: 0, width: size, height: size, borderRadius: raio, backgroundColor: p.fundoLado }} />
            <View style={{
                position: 'absolute', top: 0, left: 0, width: size, height: size, borderRadius: raio,
                backgroundColor: p.fundo, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.9)',
                alignItems: 'center', justifyContent: 'center',
            }}>
                <Icone name={name} tone={tone} size={size * 0.66} />
            </View>
        </View>
    );
}
