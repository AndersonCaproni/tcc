import React, { useState } from 'react';
import { Pressable, View, StyleSheet, Platform } from 'react-native';
import Animated from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Icone from '../icons/Icone';
import { Pontinhos } from './Carregando';
import AppText from './AppText';
import { som as tocarSom } from '../../utils/sons';
import { colors, radius, controlHeight, depth as profundidade } from '../../constants/theme';

const VARIANTES = {
    primary: { face: colors.primary, lip: colors.primaryLip, texto: colors.onPrimary },
    success: { face: colors.success, lip: colors.successLip, texto: colors.onPrimary },
    secondary: { face: colors.tile, lip: colors.tileLip, texto: colors.primary, borda: colors.tileBorder },
    light: { face: colors.onPrimary, lip: colors.primarySoft, texto: colors.primary },
    danger: { face: colors.tile, lip: colors.tileLip, texto: colors.dangerInk, borda: colors.tileBorder },
    disabled: { face: colors.locked, lip: colors.lockedLip, texto: colors.lockedInk },
};

export function tocar(tipo = 'leve') {
    if (Platform.OS === 'web') return;
    try {
        if (tipo === 'selecao') Haptics.selectionAsync();
        else if (tipo === 'sucesso') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        else if (tipo === 'erro') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
    }
}

export default function Button({
    title, onPress, variant = 'primary', size = 'large', icon, iconPosition = 'leading',
    loading = false, disabled = false, fullWidth = true, plain = false, accessibilityLabel, style,
    decorativo = false, pressionado: pressionadoFora = false, sound = 'clique',
}) {
    const [pressionado, setPressionado] = useState(false);
    const inativo = disabled || loading;
    const aoTocar = (e) => { if (sound) tocarSom(sound); onPress?.(e); };

    if (plain) {
        const cor = variant === 'danger' ? colors.dangerInk : variant === 'light' ? colors.onPrimary : colors.primary;
        return (
            <Pressable
                onPress={aoTocar}
                disabled={inativo}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel || title}
                accessibilityState={{ disabled: inativo }}
                style={({ pressed }) => [styles.plain, fullWidth ? styles.cheio : styles.ajustado, pressed && { opacity: 0.6 }, disabled && { opacity: 0.4 }, style]}
            >
                {icon ? <Icone name={icon} size={18} color={cor} /> : null}
                <AppText variant="headline" style={{ color: cor }}>{title}</AppText>
            </Pressable>
        );
    }

    const v = VARIANTES[disabled ? 'disabled' : variant];
    const altura = controlHeight[size];
    const degrau = size === 'large' ? profundidade.button : profundidade.tile;
    const afundado = (decorativo ? pressionadoFora : pressionado) && !inativo;
    const icone = icon ? <Icone name={icon} size={size === 'large' ? 20 : 18} color={v.texto} /> : null;

    const visual = (
        <>
            <View style={[styles.degrau, { top: degrau, height: altura, backgroundColor: v.lip }]} />
            <Animated.View
                style={[
                    styles.face,
                    { height: altura, backgroundColor: v.face, paddingHorizontal: size === 'large' ? 24 : 18 },
                    v.borda && { borderWidth: 2, borderColor: v.borda },
                    { transform: [{ translateY: afundado ? degrau : 0 }] },
                ]}
            >
                {loading ? (
                    <Pontinhos cor={v.texto} tamanho={8} />
                ) : (
                    <View style={styles.conteudo}>
                        {iconPosition === 'leading' && icone}
                        <AppText variant="button" uppercase numberOfLines={1} style={{ color: v.texto, fontSize: size === 'large' ? 16 : 15 }}>
                            {title}
                        </AppText>
                        {iconPosition === 'trailing' && icone}
                    </View>
                )}
            </Animated.View>
        </>
    );

    if (decorativo) {
        return (
            <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none"
                style={[{ height: altura + degrau }, fullWidth ? styles.cheio : styles.ajustado, style]}>
                {visual}
            </View>
        );
    }

    return (
        <Pressable
            onPress={aoTocar}
            onPressIn={() => { setPressionado(true); if (!inativo) tocar(); }}
            onPressOut={() => setPressionado(false)}
            disabled={inativo}
            pressRetentionOffset={16}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel || title}
            accessibilityState={{ disabled: inativo, busy: loading }}
            style={[{ height: altura + degrau }, fullWidth ? styles.cheio : styles.ajustado, style]}
        >
            {visual}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    cheio: { alignSelf: 'stretch' },
    ajustado: { alignSelf: 'flex-start' },
    degrau: { position: 'absolute', left: 0, right: 0, borderRadius: radius.m },
    face: {
        borderRadius: radius.m, alignItems: 'center', justifyContent: 'center',
        transitionProperty: 'transform', transitionDuration: '90ms', transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
    },
    conteudo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    plain: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12 },
});
