import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, fonts, typography } from '../../constants/theme';

const TONS = {
    primary: colors.ink,
    secondary: colors.inkSecondary,
    tertiary: colors.inkTertiary,
    accent: colors.primary,
    success: colors.successInk,
    danger: colors.dangerInk,
    gold: colors.goldInk,
    inverse: colors.onPrimary,
};

export default function AppText({ variant = 'body', tone = 'primary', weight, numeric, center, uppercase, style, ...props }) {
    const { weight: pesoPadrao, ...escala } = typography[variant] || typography.body;
    const peso = weight || pesoPadrao;
    return (
        <Text
            {...props}
            style={[
                escala,
                { fontFamily: fonts[peso] || fonts[700], color: TONS[tone] || tone },
                numeric && styles.numeric,
                center && styles.center,
                uppercase && styles.uppercase,
                style,
            ]}
        />
    );
}

const styles = StyleSheet.create({
    numeric: { fontVariant: ['tabular-nums'] },
    center: { textAlign: 'center' },
    uppercase: { textTransform: 'uppercase' },
});
