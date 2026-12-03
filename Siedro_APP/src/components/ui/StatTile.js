import React from 'react';
import { View, StyleSheet } from 'react-native';
import Glass from './Glass';
import AppText from './AppText';
import IconBadge from './IconBadge';
import { spacing } from '../../constants/theme';

export default function StatTile({ icon, tone = 'blue', value, label, style }) {
    return (
        <Glass strong radius={20} style={[styles.flex, style]} contentStyle={styles.conteudo}>
            <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.interno}>
                <IconBadge name={icon} tone={tone} size={34} />
                <AppText variant="title3" weight={900} numeric numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.valor}>
                    {value}
                </AppText>
                <AppText variant="caption" tone="tertiary" numberOfLines={2}>{label}</AppText>
            </View>
        </Glass>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    conteudo: { padding: spacing.m + 2 },
    interno: { gap: 6 },
    valor: { marginTop: 2 },
});
