import React, { useEffect } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, interpolate, Extrapolation, Easing,
} from 'react-native-reanimated';
import Icone from '../icons/Icone';
import { AppText, tocar } from '../ui';
import { som } from '../../utils/sons';
import { useReducedMotion } from '../ui/useAcessibilidade';
import { colors, fonts } from '../../constants/theme';

const ESTILOS = {
    done: { face: colors.primary, lado: colors.primaryLip, icone: colors.onPrimary },
    active: { face: colors.gold, lado: colors.goldLip, icone: colors.goldInk },
    locked: { face: '#C6D3E8', lado: '#9FB1CE', icone: '#4F5F7E' },
};

function Estrelas({ quantidade }) {
    return (
        <View style={styles.estrelas} accessible={false}>
            {[0, 1, 2].map((i) => (
                <Icone
                    key={i}
                    name="estrela"
                    size={i === 1 ? 24 : 19}
                    tone={i < quantidade ? 'gold' : 'locked'}
                    style={i === 1 ? styles.estrelaMeio : null}
                />
            ))}
        </View>
    );
}

export default function MapNode({
    fase, estrelas, numero, onPress, onLocked, scrollY, topoMapa, alturaTela, rotulo, accessibilityLabel,
}) {
    const reduzido = useReducedMotion();
    const status = fase.status;
    const ativa = status === 'active';
    const bloqueada = status === 'locked';
    const tamanho = fase.chefe ? 88 : ativa ? 82 : 72;
    const lateral = fase.chefe ? 11 : 9;
    const e = ESTILOS[status] || ESTILOS.locked;

    const pulso = useSharedValue(0);
    const balanco = useSharedValue(0);
    const afundar = useSharedValue(0);

    useEffect(() => {
        if (!ativa || reduzido) { pulso.set(0); return; }
        pulso.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1));
    }, [ativa, reduzido, pulso]);

    const entrada = useAnimatedStyle(() => {
        if (reduzido || !topoMapa) return {};
        const visivel = scrollY.get() + alturaTela - (topoMapa + fase.y);
        return {
            opacity: interpolate(visivel, [-20, 120], [0.4, 1], Extrapolation.CLAMP),
            transform: [{ scale: interpolate(visivel, [-20, 140], [0.8, 1], Extrapolation.CLAMP) }],
        };
    });

    const anel = useAnimatedStyle(() => ({
        opacity: interpolate(pulso.get(), [0, 1], [0.55, 0]),
        transform: [{ scale: interpolate(pulso.get(), [0, 1], [1, 1.55]) }],
    }));

    const corpo = useAnimatedStyle(() => ({
        transform: [{ translateX: balanco.get() }],
    }));

    const face = useAnimatedStyle(() => ({ transform: [{ translateY: afundar.get() * (lateral - 2) }] }));

    const balancar = () => {
        tocar('erro');
        som('bloqueado');
        if (reduzido) return;
        balanco.set(withSequence(
            withTiming(-8, { duration: 50 }), withTiming(8, { duration: 70 }),
            withTiming(-5, { duration: 60 }), withTiming(0, { duration: 60 }),
        ));
    };

    return (
        <Animated.View style={[styles.posicao, { left: fase.x - 80, top: fase.y - tamanho / 2 - 30 }, entrada]} pointerEvents="box-none">
            <View style={styles.coluna} pointerEvents="box-none">
                <View style={styles.espacoEstrelas}>{status === 'done' ? <Estrelas quantidade={estrelas} /> : null}</View>

                <Animated.View style={corpo}>
                    <Pressable
                        onPress={bloqueada ? () => { balancar(); onLocked?.(); } : () => { som('clique'); onPress?.(); }}
                        onPressIn={() => { if (!bloqueada) { afundar.set(withTiming(1, { duration: 90 })); tocar(); } }}
                        onPressOut={() => afundar.set(withTiming(0, { duration: 120 }))}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={accessibilityLabel}
                        accessibilityState={{ disabled: bloqueada }}
                        style={{ width: tamanho, height: tamanho + lateral }}
                    >
                        {ativa ? (
                            <Animated.View style={[styles.anel, { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }, anel]} />
                        ) : null}
                        <View style={[styles.sombra, { width: tamanho * 0.9, left: tamanho * 0.05, top: tamanho + lateral - 10 }]} />
                        <View style={[styles.camada, { top: lateral, width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: e.lado }]} />
                        <Animated.View style={[styles.camada, styles.face, { width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: e.face }, face]}>
                            <View style={[styles.reflexo, { width: tamanho * 0.62, height: tamanho * 0.28, borderRadius: tamanho, top: tamanho * 0.1 }]} />
                            {fase.chefe ? (
                                <Icone name="trofeu" size={tamanho * 0.48} color={e.icone} />
                            ) : status === 'done' ? (
                                <Icone name="check" size={tamanho * 0.5} color={e.icone} weight={3.4} />
                            ) : ativa ? (
                                <Icone name="jogar" size={tamanho * 0.46} color={e.icone} style={{ marginLeft: 3 }} />
                            ) : (
                                <AppText style={{ fontFamily: fonts[900], fontSize: tamanho * 0.34, lineHeight: tamanho * 0.42, color: e.icone }}>{numero}</AppText>
                            )}
                            {bloqueada ? (
                                <View style={styles.cadeado}><Icone name="cadeado" size={13} color={colors.onPrimary} weight={2.8} /></View>
                            ) : null}
                        </Animated.View>
                    </Pressable>
                </Animated.View>

                {rotulo ? (
                    <View style={[styles.rotulo, bloqueada && styles.rotuloBloqueado]}>
                        <AppText variant="footnote" weight={800} tone={bloqueada ? 'tertiary' : 'primary'} numberOfLines={2} center>{rotulo}</AppText>
                    </View>
                ) : null}
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    posicao: { position: 'absolute', width: 160, alignItems: 'center' },
    coluna: { alignItems: 'center' },
    espacoEstrelas: { height: 26, justifyContent: 'flex-end', marginBottom: 4 },
    estrelas: { flexDirection: 'row', alignItems: 'flex-end', gap: 1 },
    estrelaMeio: { marginBottom: 4 },
    camada: { position: 'absolute', left: 0, top: 0 },
    face: { alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.55)', overflow: 'hidden' },
    reflexo: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.28)' },
    sombra: { position: 'absolute', height: 14, borderRadius: 10, backgroundColor: 'rgba(11,40,100,0.18)' },
    anel: { position: 'absolute', left: 0, top: 0, borderWidth: 6, borderColor: colors.gold },
    cadeado: {
        position: 'absolute', right: 6, bottom: 6, width: 22, height: 22, borderRadius: 11,
        backgroundColor: colors.lockedInk, alignItems: 'center', justifyContent: 'center',
    },
    rotulo: {
        marginTop: 8, maxWidth: 150, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.85)',
    },
    rotuloBloqueado: { backgroundColor: 'rgba(255,255,255,0.55)' },
});
