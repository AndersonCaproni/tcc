import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Icone from '../icons/Icone';
import AppText from './AppText';
import Glass from './Glass';
import { som } from '../../utils/sons';
import { colors, spacing } from '../../constants/theme';

export function ListSection({ title, footer, children, style }) {
    const linhas = React.Children.toArray(children).filter(Boolean);
    return (
        <View style={[styles.secao, style]}>
            {title ? <AppText variant="headline" style={styles.titulo} accessibilityRole="header">{title}</AppText> : null}
            <Glass strong>
                {linhas.map((linha, i) => (
                    <View key={linha.key ?? i}>
                        {linha}
                        {i < linhas.length - 1 ? <View style={styles.separador} /> : null}
                    </View>
                ))}
            </Glass>
            {footer ? <AppText variant="footnote" tone="tertiary" style={styles.rodape}>{footer}</AppText> : null}
        </View>
    );
}

export function ListRow({
    title, subtitle, value, leading, accessory, onPress, destructive, center, highlighted,
    titleLines = 1, accessibilityLabel, accessibilityState, accessibilityRole = 'button',
}) {
    const conteudo = (pressed) => (
        <View style={[styles.linha, highlighted && styles.destacada, pressed && styles.pressionada]}>
            {leading ? <View style={styles.inicio}>{leading}</View> : null}
            <View style={[styles.textos, center && styles.centro]}>
                <AppText variant="callout" weight={700} tone={destructive ? 'danger' : 'primary'} numberOfLines={titleLines} center={center}>
                    {title}
                </AppText>
                {subtitle ? <AppText variant="footnote" weight={600} tone="tertiary" numberOfLines={2}>{subtitle}</AppText> : null}
            </View>
            {value ? (typeof value === 'string'
                ? <AppText variant="callout" weight={700} tone="secondary" numberOfLines={1} style={styles.valor}>{value}</AppText>
                : value) : null}
            {accessory === 'chevron' ? <Icone name="chevron-direita" size={20} color={colors.inkTertiary} /> : null}
            {accessory === 'check' ? (
                <View style={styles.check}><Icone name="check" size={16} color={colors.onPrimary} /></View>
            ) : null}
            {accessory && typeof accessory !== 'string' ? accessory : null}
        </View>
    );

    if (!onPress) return conteudo(false);
    return (
        <Pressable onPress={(e) => { som('clique'); onPress(e); }} accessibilityRole={accessibilityRole} accessibilityLabel={accessibilityLabel} accessibilityState={accessibilityState}>
            {({ pressed }) => conteudo(pressed)}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    secao: { marginBottom: spacing.section },
    titulo: { marginBottom: spacing.m, marginLeft: spacing.xs },
    rodape: { marginHorizontal: spacing.xs, marginTop: spacing.s },
    separador: { height: 1, backgroundColor: colors.separator, marginLeft: spacing.xl },
    linha: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.l, paddingVertical: spacing.m, gap: spacing.m },
    destacada: { backgroundColor: 'rgba(0,102,255,0.08)' },
    pressionada: { backgroundColor: 'rgba(0,102,255,0.06)' },
    inicio: { alignItems: 'center', justifyContent: 'center' },
    textos: { flex: 1, gap: 2 },
    centro: { alignItems: 'center' },
    valor: { maxWidth: '45%' },
    check: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
