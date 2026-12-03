import React, { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import AppText from './AppText';
import Glass from './Glass';
import { tocar } from './Button';
import { som } from '../../utils/sons';
import { colors, radius, shadows } from '../../constants/theme';
import { useReducedMotion } from './useAcessibilidade';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export default function SegmentedControl({ options, value, onChange, style }) {
    const [larguras, setLarguras] = useState({});
    const x = useSharedValue(0);
    const w = useSharedValue(0);
    const reduzido = useReducedMotion();

    useEffect(() => {
        const l = larguras[value];
        if (!l) return;
        const cfg = { duration: 250, easing: EASE_IN_OUT };
        x.set(reduzido ? l.x : withTiming(l.x, cfg));
        w.set(reduzido ? l.width : withTiming(l.width, cfg));
    }, [value, larguras, reduzido, x, w]);

    const pilula = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }], width: w.get() }));

    return (
        <Glass radius={radius.m + 4} strong style={style} contentStyle={styles.trilho}>
            <View style={styles.linha} accessibilityRole="tablist">
                <Animated.View style={[styles.pilula, pilula]} />
                {options.map((opcao) => {
                    const ativo = opcao.value === value;
                    return (
                        <Pressable
                            key={opcao.value}
                            onLayout={(e) => {
                                const { x: px, width } = e.nativeEvent.layout;
                                setLarguras((l) => ({ ...l, [opcao.value]: { x: px, width } }));
                            }}
                            onPress={() => { if (!ativo) { tocar('selecao'); som('selecao'); onChange(opcao.value); } }}
                            accessibilityRole="tab"
                            accessibilityState={{ selected: ativo }}
                            style={styles.segmento}
                        >
                            <AppText variant="subhead" weight={800} tone={ativo ? 'accent' : 'secondary'} numberOfLines={1}>{opcao.label}</AppText>
                        </Pressable>
                    );
                })}
            </View>
        </Glass>
    );
}

const styles = StyleSheet.create({
    trilho: { padding: 4 },
    linha: { flexDirection: 'row' },
    pilula: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius.m, backgroundColor: colors.tile, boxShadow: shadows.soft },
    segmento: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
});
