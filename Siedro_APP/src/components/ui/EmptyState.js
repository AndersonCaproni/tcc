import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import Button from './Button';
import Mascot from './Mascot';
import { spacing } from '../../constants/theme';

export default function EmptyState({ title, message, actionTitle, onAction, mascot = true, pose = 'procurando', style }) {
    return (
        <View style={[styles.caixa, style]}>
            {mascot ? <Mascot size={104} pose={pose} style={styles.mascote} /> : null}
            {title ? <AppText variant="title3" center>{title}</AppText> : null}
            {message ? <AppText variant="callout" tone="secondary" center style={styles.mensagem}>{message}</AppText> : null}
            {actionTitle ? (
                <Button title={actionTitle} onPress={onAction} variant="secondary" size="medium" fullWidth={false} style={styles.acao} />
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    caixa: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
    mascote: { marginBottom: spacing.m },
    mensagem: { marginTop: spacing.s, maxWidth: 320 },
    acao: { marginTop: spacing.xl, alignSelf: 'center' },
});
