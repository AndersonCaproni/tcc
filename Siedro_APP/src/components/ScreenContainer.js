import React from 'react';
import { ScrollView, View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Aurora from './ui/Aurora';
import { screenPadding, spacing } from '../constants/theme';

export default function ScreenContainer({
    children, scroll = true, edges = ['bottom'], keyboard = false, footer, refreshControl, contentStyle, scrollRef, background = true,
}) {
    const corpo = scroll ? (
        <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.conteudo, contentStyle]}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.coluna}>{children}</View>
        </ScrollView>
    ) : (
        <View style={[styles.conteudo, styles.flex, contentStyle]}>
            <View style={[styles.coluna, styles.flex]}>{children}</View>
        </View>
    );

    const conteudo = (
        <>
            {corpo}
            {footer ? <View style={styles.rodape}><View style={styles.coluna}>{footer}</View></View> : null}
        </>
    );

    return (
        <View style={styles.flex}>
            {background ? <Aurora /> : null}
            <SafeAreaView style={styles.flex} edges={edges}>
                {keyboard ? (
                    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                        {conteudo}
                    </KeyboardAvoidingView>
                ) : conteudo}
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    conteudo: { paddingHorizontal: screenPadding, paddingTop: spacing.l, paddingBottom: spacing.xxxl, flexGrow: 1 },
    coluna: { width: '100%', maxWidth: 560, alignSelf: 'center' },
    rodape: { paddingHorizontal: screenPadding, paddingTop: spacing.m, paddingBottom: spacing.m },
});
