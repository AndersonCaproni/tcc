import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useReducedTransparency } from './useAcessibilidade';
import { colors, radius as raios, shadows, cardPadding } from '../../constants/theme';

const liquidGlass = Platform.OS === 'ios' && isLiquidGlassAvailable();

export default function Glass({ children, style, contentStyle, radius = raios.l, padded = false, strong = false, intensity = 40, floating = false }) {
    const reduzida = useReducedTransparency();
    const cantos = { borderRadius: radius };

    return (
        <View style={[cantos, { boxShadow: floating ? shadows.floating : shadows.glass }, style]}>
            <View style={[styles.recorte, cantos, reduzida && styles.solida]}>
                {liquidGlass && !reduzida ? (
                    <GlassView glassEffectStyle="regular" style={StyleSheet.absoluteFill} />
                ) : !reduzida ? (
                    <>
                        <BlurView intensity={intensity} tint="light" style={StyleSheet.absoluteFill} />
                        <View style={[StyleSheet.absoluteFill, { backgroundColor: strong ? colors.glassStrong : colors.glass }]} />
                    </>
                ) : null}
                <View style={[cantos, styles.borda]} pointerEvents="none" />
                <View style={[padded && styles.padding, contentStyle]}>{children}</View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    recorte: { overflow: 'hidden' },
    solida: { backgroundColor: colors.glassSolid },
    borda: { ...StyleSheet.absoluteFillObject, borderWidth: 1, borderColor: colors.glassBorder },
    padding: { padding: cardPadding },
});
