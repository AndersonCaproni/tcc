import React, { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Glass from './Glass';
import AppText from './AppText';
import { tocar } from './Button';
import { som } from '../../utils/sons';
import { TAB_BAR_HEIGHT } from './TabScreen';
import { useReducedMotion } from './useAcessibilidade';
import { colors } from '../../constants/theme';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export default function GlassTabBar({ state, descriptors, navigation }) {
    const insets = useSafeAreaInsets();
    const [posicoes, setPosicoes] = useState({});
    const x = useSharedValue(0);
    const w = useSharedValue(0);
    const reduzido = useReducedMotion();

    useEffect(() => {
        const p = posicoes[state.index];
        if (!p) return;
        const cfg = { duration: 250, easing: EASE_IN_OUT };
        x.set(reduzido ? p.x : withTiming(p.x, cfg));
        w.set(reduzido ? p.width : withTiming(p.width, cfg));
    }, [state.index, posicoes, reduzido, x, w]);

    const pilula = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }], width: w.get() }));

    return (
        <View pointerEvents="box-none" style={[styles.posicao, { bottom: Math.max(insets.bottom, 12) }]}>
            <Glass radius={TAB_BAR_HEIGHT / 2} floating strong intensity={60} style={styles.largura} contentStyle={styles.linha}>
                <View style={styles.linhaInterna} accessibilityRole="tablist">
                    <Animated.View style={[styles.pilula, pilula]} />
                    {state.routes.map((route, index) => {
                        const { options } = descriptors[route.key];
                        const ativo = state.index === index;
                        const cor = ativo ? colors.primary : colors.inkTertiary;
                        const aoTocar = () => {
                            const evento = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                            if (!ativo && !evento.defaultPrevented) {
                                tocar('selecao');
                                som('selecao');
                                navigation.navigate(route.name, route.params);
                            }
                        };
                        return (
                            <Pressable
                                key={route.key}
                                onPress={aoTocar}
                                onLayout={(e) => {
                                    const { x: px, width } = e.nativeEvent.layout;
                                    setPosicoes((p) => ({ ...p, [index]: { x: px, width } }));
                                }}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: ativo }}
                                accessibilityLabel={options.title}
                                style={styles.aba}
                            >
                                <Ionicons name={options.tabBarIconName?.(ativo)} size={24} color={cor} />
                                <AppText variant="caption" weight={800} numberOfLines={1} style={{ color: cor }}>{options.title}</AppText>
                            </Pressable>
                        );
                    })}
                </View>
            </Glass>
        </View>
    );
}

const styles = StyleSheet.create({
    posicao: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
    largura: { width: '100%', maxWidth: 520 },
    linha: { height: TAB_BAR_HEIGHT, padding: 6 },
    linhaInterna: { flex: 1, flexDirection: 'row' },
    pilula: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: (TAB_BAR_HEIGHT - 12) / 2, backgroundColor: colors.primaryTint },
    aba: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
});
