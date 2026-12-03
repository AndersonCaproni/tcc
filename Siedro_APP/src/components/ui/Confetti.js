import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming, Easing } from 'react-native-reanimated';
import { useReducedMotion } from './useAcessibilidade';

const CORES = ['#0066FF', '#38BDF8', '#FFC23C', '#21A85E', '#8EC1FF', '#FFFFFF'];

function Peca({ largura, altura, indice }) {
    const p = useMemo(() => ({
        x: Math.random() * largura,
        deriva: (Math.random() - 0.5) * 160,
        giro: (Math.random() - 0.5) * 900,
        atraso: Math.random() * 250,
        duracao: 1600 + Math.random() * 900,
        w: 7 + Math.random() * 7,
        h: 10 + Math.random() * 8,
        cor: CORES[indice % CORES.length],
        redonda: indice % 3 === 0,
    }), [largura, indice]);
    const t = useSharedValue(0);

    useEffect(() => {
        t.set(withDelay(p.atraso, withTiming(1, { duration: p.duracao, easing: Easing.out(Easing.quad) })));
    }, [p, t]);

    const estilo = useAnimatedStyle(() => ({
        opacity: t.get() < 0.85 ? 1 : (1 - t.get()) / 0.15,
        transform: [
            { translateX: p.x + p.deriva * t.get() },
            { translateY: -40 + (altura * 0.75) * t.get() },
            { rotate: `${p.giro * t.get()}deg` },
        ],
    }));

    return (
        <Animated.View
            style={[styles.peca, { width: p.w, height: p.redonda ? p.w : p.h, borderRadius: p.redonda ? p.w / 2 : 2, backgroundColor: p.cor }, estilo]}
        />
    );
}

export default function Confetti({ quantidade = 36 }) {
    const { width, height } = useWindowDimensions();
    const reduzido = useReducedMotion();
    if (reduzido) return null;
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
            {Array.from({ length: quantidade }).map((_, i) => <Peca key={i} indice={i} largura={width} altura={height} />)}
        </View>
    );
}

const styles = StyleSheet.create({
    peca: { position: 'absolute', top: 0, left: 0 },
});
