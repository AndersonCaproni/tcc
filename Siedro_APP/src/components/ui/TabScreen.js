import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, interpolate, Extrapolation,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Aurora from './Aurora';
import Glass from './Glass';
import AppText from './AppText';
import { useReducedMotion } from './useAcessibilidade';
import { screenPadding, spacing } from '../../constants/theme';

export const TAB_BAR_HEIGHT = 68;

export function useTabBarSpace() {
    const insets = useSafeAreaInsets();
    return TAB_BAR_HEIGHT + Math.max(insets.bottom, 12) + spacing.xxxl;
}

export default function TabScreen({ title, compactTitle, header, children, refreshControl, scrollRef, scrollY: scrollExterno, overlay }) {
    const insets = useSafeAreaInsets();
    const espacoAbas = useTabBarSpace();
    const scrollInterno = useSharedValue(0);
    const scrollY = scrollExterno || scrollInterno;
    const reduzido = useReducedMotion();

    const onScroll = useAnimatedScrollHandler((e) => { scrollY.set(e.contentOffset.y); });

    const barraCompacta = useAnimatedStyle(() => ({
        opacity: interpolate(scrollY.get(), [30, 70], [0, 1], Extrapolation.CLAMP),
    }));

    const tituloGrande = useAnimatedStyle(() => {
        const y = scrollY.get();
        if (reduzido) return { opacity: interpolate(y, [0, 60], [1, 0], Extrapolation.CLAMP) };
        return {
            opacity: interpolate(y, [0, 60], [1, 0], Extrapolation.CLAMP),
            transform: [
                { translateY: interpolate(y, [0, 60], [0, -12], Extrapolation.CLAMP) },
                { scale: interpolate(y, [-120, 0], [1.08, 1], Extrapolation.CLAMP) },
            ],
        };
    });

    return (
        <View style={styles.tela}>
            <Aurora scrollY={scrollY} />
            <Animated.ScrollView
                ref={scrollRef}
                onScroll={onScroll}
                scrollEventThrottle={16}
                refreshControl={refreshControl}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingTop: insets.top + spacing.l, paddingBottom: espacoAbas, paddingHorizontal: screenPadding }}
            >
                <View style={styles.coluna}>
                    <Animated.View style={[styles.cabecalho, tituloGrande]}>
                        {header || <AppText variant="display" accessibilityRole="header">{title}</AppText>}
                    </Animated.View>
                    {children}
                </View>
            </Animated.ScrollView>

            <Animated.View pointerEvents="none" style={[styles.barra, barraCompacta]}>
                <Glass radius={0} strong intensity={60} contentStyle={[styles.barraConteudo, { height: insets.top + 50 }]}>
                    <AppText variant="headline" numberOfLines={1}>{compactTitle || title}</AppText>
                </Glass>
            </Animated.View>

            {overlay ? (
                <View pointerEvents="box-none" style={[styles.overlay, { bottom: espacoAbas - spacing.l }]}>{overlay}</View>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    tela: { flex: 1 },
    coluna: { width: '100%', maxWidth: 600, alignSelf: 'center' },
    cabecalho: { marginBottom: spacing.xl, transformOrigin: 'left center' },
    barra: { position: 'absolute', top: 0, left: 0, right: 0 },
    overlay: { position: 'absolute', left: screenPadding, right: screenPadding, alignItems: 'center' },
    barraConteudo: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 13, paddingHorizontal: 60 },
});
