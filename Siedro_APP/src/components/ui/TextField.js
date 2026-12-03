import React, { forwardRef, useEffect, useState } from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import Icone from '../icons/Icone';
import AppText from './AppText';
import { useAppLanguage } from '../../context/AppLanguageContext';
import { som } from '../../utils/sons';
import { colors, fonts, radius } from '../../constants/theme';

const TextField = forwardRef(function TextField(
    { label, hint, error, secure = false, icon, style, inputStyle, multiline, ...props }, ref
) {
    const { t } = useAppLanguage();
    const [visivel, setVisivel] = useState(false);
    const [focado, setFocado] = useState(false);
    const idDica = label ? `${label}-dica` : undefined;

    useEffect(() => { if (error) som('aviso'); }, [error]);

    return (
        <View style={[styles.wrapper, style]}>
            {label ? <AppText variant="subhead" weight={800} style={styles.label}>{label}</AppText> : null}
            <View style={[
                styles.campo,
                multiline && styles.campoMultilinha,
                focado && styles.campoFocado,
                !!error && styles.campoErro,
            ]}>
                {icon ? <Icone name={icon} size={20} color={focado ? colors.primary : colors.inkTertiary} style={styles.icone} /> : null}
                <TextInput
                    ref={ref}
                    {...props}
                    multiline={multiline}
                    secureTextEntry={secure && !visivel}
                    placeholderTextColor={colors.inkTertiary}
                    onFocus={(e) => { setFocado(true); props.onFocus?.(e); }}
                    onBlur={(e) => { setFocado(false); props.onBlur?.(e); }}
                    accessibilityLabel={label || props.accessibilityLabel}
                    accessibilityHint={hint}
                    aria-describedby={hint || error ? idDica : undefined}
                    style={[styles.input, icon && styles.inputComIcone, multiline && styles.inputMultilinha, inputStyle]}
                />
                {secure ? (
                    <Pressable
                        onPress={() => { som('selecao'); setVisivel((v) => !v); }}
                        accessibilityRole="button"
                        accessibilityLabel={visivel ? t('hide_password') : t('show_password')}
                        hitSlop={8}
                        style={styles.olho}
                    >
                        <Icone name={visivel ? 'olho-fechado' : 'olho'} size={20} color={colors.inkTertiary} />
                    </Pressable>
                ) : null}
            </View>
            {error ? (
                <View style={styles.linhaAbaixo}>
                    <Icone name="alerta" tone="red" size={16} />
                    <AppText nativeID={idDica} variant="footnote" tone="danger" style={styles.flex}>{error}</AppText>
                </View>
            ) : hint ? (
                <AppText nativeID={idDica} variant="footnote" tone="tertiary" style={styles.abaixo}>{hint}</AppText>
            ) : null}
        </View>
    );
});

export default TextField;

const styles = StyleSheet.create({
    wrapper: { alignSelf: 'stretch' },
    label: { marginBottom: 8, marginLeft: 4 },
    campo: {
        flexDirection: 'row', alignItems: 'center', minHeight: 54,
        backgroundColor: colors.tile, borderRadius: radius.m,
        borderWidth: 2, borderColor: colors.tileBorder,
    },
    campoMultilinha: { alignItems: 'flex-start' },
    campoFocado: { borderColor: colors.primary, backgroundColor: '#FBFDFF' },
    campoErro: { borderColor: colors.danger },
    icone: { marginLeft: 16 },
    input: {
        flex: 1, minWidth: 0, fontFamily: fonts[600], fontSize: 17, color: colors.ink,
        paddingHorizontal: 16, paddingVertical: 14, outlineStyle: 'none',
    },
    inputComIcone: { paddingLeft: 10 },
    inputMultilinha: { minHeight: 140, textAlignVertical: 'top' },
    olho: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    abaixo: { marginTop: 6, marginLeft: 4 },
    linhaAbaixo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, marginLeft: 4 },
    flex: { flex: 1 },
});
