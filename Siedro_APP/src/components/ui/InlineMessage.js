import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Icone from '../icons/Icone';
import AppText from './AppText';
import { som } from '../../utils/sons';
import { colors, radius, spacing } from '../../constants/theme';

const TONS = {
    error: { fundo: colors.dangerTint, cor: colors.dangerInk, icone: 'alerta', tom: 'red' },
    success: { fundo: colors.successTint, cor: colors.successInk, icone: 'acerto', tom: 'green' },
    info: { fundo: colors.primaryTint, cor: colors.primary, icone: 'info', tom: 'blue' },
    gold: { fundo: colors.goldTint, cor: colors.goldInk, icone: 'trofeu', tom: 'gold' },
};

export default function InlineMessage({ tone = 'error', text, icon, style }) {
    useEffect(() => { if (text && tone === 'error') som('aviso'); }, [text, tone]);
    if (!text) return null;
    const t = TONS[tone];
    return (
        <View style={[styles.caixa, { backgroundColor: t.fundo }, style]} accessibilityRole="alert" accessibilityLiveRegion="polite">
            <Icone name={icon || t.icone} tone={t.tom} size={22} style={styles.icone} />
            <AppText variant="subhead" weight={700} style={[styles.texto, { color: tone === 'info' ? colors.ink : t.cor }]}>{text}</AppText>
        </View>
    );
}

const styles = StyleSheet.create({
    caixa: { flexDirection: 'row', gap: spacing.s, padding: spacing.l, borderRadius: radius.m, alignItems: 'flex-start' },
    icone: { marginTop: 0 },
    texto: { flex: 1 },
});
