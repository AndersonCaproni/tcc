import React, { useEffect } from 'react';
import { View, StyleSheet, Platform, Image } from 'react-native';
import Animated, {
    useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, withDelay, Easing,
} from 'react-native-reanimated';
import { Video, ResizeMode } from 'expo-av';
import { useReducedMotion } from './useAcessibilidade';
import AppText from './AppText';
import Mascot from './Mascot';
import Aurora from './Aurora';
import { colors, spacing } from '../../constants/theme';

const VIDEO = require('../../assets/loading.mp4');
const CABECA = require('../../assets/logo.png');

function Ponto({ atraso, cor, tamanho }) {
    const reduzido = useReducedMotion();
    const y = useSharedValue(0);
    useEffect(() => {
        if (reduzido) return;
        y.set(withDelay(atraso, withRepeat(withSequence(
            withTiming(-tamanho * 0.9, { duration: 280, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) }),
            withTiming(0, { duration: 360 }),
        ), -1)));
    }, [reduzido, y, atraso, tamanho]);
    const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
    return <Animated.View style={[{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cor }, estilo]} />;
}

export function Pontinhos({ cor = colors.primary, tamanho = 10, style }) {
    return (
        <View style={[styles.pontos, { gap: tamanho * 0.7, height: tamanho * 2 }, style]} accessibilityRole="progressbar">
            {[0, 1, 2].map((i) => <Ponto key={i} atraso={i * 140} cor={cor} tamanho={tamanho} />)}
        </View>
    );
}

function MascoteAnimado({ tamanho }) {
    if (Platform.OS === 'web') {
        return (
            <video src={VIDEO} poster={CABECA} width={tamanho} height={tamanho} autoPlay loop muted playsInline
                style={{ objectFit: 'contain', display: 'block' }} />
        );
    }
    return (
        <Video source={VIDEO} posterSource={CABECA} usePoster style={{ width: tamanho, height: tamanho }}
            resizeMode={ResizeMode.CONTAIN} shouldPlay isLooping isMuted />
    );
}

export function Medalhao({ tamanho = 176, animado = true, children }) {
    return (
        <View style={[styles.medalhao, { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }]}>
            {children || (animado
                ? <MascoteAnimado tamanho={tamanho * 0.85} />
                : <Image source={CABECA} style={{ width: tamanho * 0.85, height: tamanho * 0.85 }} />)}
        </View>
    );
}

export function TelaAbertura() {
    return (
        <View style={styles.abertura}>
            <Aurora />
            <Medalhao />
            <Pontinhos style={styles.pontosAbertura} />
        </View>
    );
}

export default function Carregando({ texto, style }) {
    return (
        <View style={[styles.bloco, style]} accessibilityLiveRegion="polite">
            <Mascot size={112} mood="idle" pose="musica" />
            <Pontinhos style={styles.pontosBloco} />
            {texto ? <AppText variant="subhead" tone="secondary" center>{texto}</AppText> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    pontos: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
    medalhao: {
        backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        borderWidth: 6, borderColor: colors.primaryTint, boxShadow: '0px 12px 32px rgba(11,58,140,0.18)',
    },
    abertura: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.skyBottom },
    pontosAbertura: { marginTop: 28 },
    bloco: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxxl, gap: spacing.s },
    pontosBloco: { marginTop: spacing.s },
});
