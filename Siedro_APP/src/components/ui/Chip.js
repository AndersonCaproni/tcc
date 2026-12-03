import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import Glass from './Glass';
import AppText from './AppText';
import { som } from '../../utils/sons';

export default function Chip({ children, label, onPress, accessibilityLabel, accessibilityHint, style }) {
    const conteudo = (
        <Glass radius={22} strong style={style} contentStyle={styles.conteudo}>
            {children}
            {label != null ? <AppText variant="callout" weight={800} numeric numberOfLines={1}>{label}</AppText> : null}
        </Glass>
    );
    if (!onPress) return <View accessible accessibilityLabel={accessibilityLabel}>{conteudo}</View>;
    return (
        <Pressable
            onPress={(e) => { som('clique'); onPress(e); }}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint}
            style={({ pressed }) => pressed && { opacity: 0.75, transform: [{ scale: 0.97 }] }}
        >
            {conteudo}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    conteudo: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 14 },
});
