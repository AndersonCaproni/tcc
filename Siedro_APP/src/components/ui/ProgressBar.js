import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { colors } from '../../constants/theme';
import { useReducedMotion } from './useAcessibilidade';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export default function ProgressBar({ value = 0, color = colors.primary, track = colors.locked, height = 14, style, accessibilityLabel }) {
    const pct = Math.max(0, Math.min(1, value || 0));
    const [largura, setLargura] = useState(0);
    const w = useSharedValue(0);
    const reduzido = useReducedMotion();

    useEffect(() => {
        if (!largura) return;
        const alvo = largura * pct;
        w.set(reduzido ? alvo : withTiming(alvo, { duration: 450, easing: EASE_IN_OUT }));
    }, [largura, pct, reduzido, w]);

    const preenchido = useAnimatedStyle(() => ({ width: w.get() }));

    return (
        <View
            onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
            accessibilityRole="progressbar"
            accessibilityLabel={accessibilityLabel}
            accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
            style={[{ height, borderRadius: height / 2, backgroundColor: track }, styles.trilho, style]}
        >
            <Animated.View style={[styles.preenchido, { borderRadius: height / 2, backgroundColor: color }, preenchido]}>
                {pct > 0.04 ? (
                    <View style={[styles.brilho, { top: height * 0.22, height: Math.max(3, height * 0.22), borderRadius: height }]} />
                ) : null}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    trilho: { overflow: 'hidden' },
    preenchido: { position: 'absolute', left: 0, top: 0, bottom: 0 },
    brilho: { position: 'absolute', left: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.35)' },
});
