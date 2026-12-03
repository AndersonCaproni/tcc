import React from 'react';
import { Modal, View, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppText from './AppText';
import Button from './Button';
import Glass from './Glass';
import { som } from '../../utils/sons';
import { useAppLanguage } from '../../context/AppLanguageContext';
import { colors, radius, spacing } from '../../constants/theme';

export default function Sheet({ visible, title, onClose, children }) {
    const insets = useSafeAreaInsets();
    const { t } = useAppLanguage();

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={styles.fundo} onPress={() => { som('voltar'); onClose(); }} accessibilityRole="button" accessibilityLabel={t('close')} />
            <Glass radius={radius.xl} floating strong intensity={60} style={styles.folha} contentStyle={[styles.conteudo, { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.xl }]}>
                <View accessibilityViewIsModal>
                    <View style={styles.alca} />
                    {title ? <AppText variant="title3" center style={styles.titulo}>{title}</AppText> : null}
                    <ScrollView style={styles.lista} bounces={false}>{children}</ScrollView>
                    <Button title={t('cancel')} variant="secondary" sound="voltar" onPress={onClose} style={styles.cancelar} />
                </View>
            </Glass>
        </Modal>
    );
}

const styles = StyleSheet.create({
    fundo: { flex: 1, backgroundColor: colors.scrim },
    folha: { position: 'absolute', left: 8, right: 8, bottom: 0, maxHeight: '85%', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    conteudo: { paddingHorizontal: spacing.xl, paddingTop: spacing.m },
    alca: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(11,27,63,0.18)', marginBottom: spacing.l },
    titulo: { marginBottom: spacing.l },
    lista: { flexGrow: 0 },
    cancelar: { marginTop: spacing.l },
});
