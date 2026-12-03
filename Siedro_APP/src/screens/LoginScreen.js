import React, { useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icone from '../components/icons/Icone';
import { useAuth } from '../context/AuthContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import { AppText, Aurora, Button, InlineMessage, Mascot, TextField } from '../components/ui';
import { som } from '../utils/sons';
import { LANGUAGE_NAMES } from '../i18n/translations';
import { mensagemDeErro } from '../utils/erros';
import { CODIGO_EMAIL_NAO_CONFIRMADO } from '../services/api';
import { colors, radius, screenPadding, spacing } from '../constants/theme';

export default function LoginScreen({ navigation }) {
    const { signIn, sessionExpired, dismissSessionExpired } = useAuth();
    const { t, appLang } = useAppLanguage();
    const insets = useSafeAreaInsets();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState(null);
    const senhaRef = useRef(null);

    const entrar = async () => {
        setErro(null);
        if (!email.trim() || !password) {
            setErro(t('validation_fill_email_password'));
            return;
        }
        setLoading(true);
        try {
            await signIn(email, password);
        } catch (error) {
            setLoading(false);
            if (error?.codigo === CODIGO_EMAIL_NAO_CONFIRMADO) {
                navigation.navigate('VerifyEmail', { email: email.trim() });
                return;
            }
            setErro(mensagemDeErro(error, t, 'login_error'));
        }
    };

    return (
        <View style={styles.tela}>
            <Aurora variant="site" />
            <KeyboardAvoidingView style={styles.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + spacing.l, paddingBottom: insets.bottom + spacing.xxl }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.coluna}>
                        <Pressable
                            onPress={() => { som('clique'); navigation.navigate('AppLanguage'); }}
                            accessibilityRole="button"
                            accessibilityLabel={`${t('app_language_title')}: ${LANGUAGE_NAMES[appLang]}`}
                            style={({ pressed }) => [styles.idioma, pressed && { opacity: 0.7 }]}
                        >
                            <Icone name="globo" size={18} color={colors.primary} />
                            <AppText variant="subhead" weight={800} tone="accent">{LANGUAGE_NAMES[appLang]}</AppText>
                            <Icone name="chevron-baixo" size={14} color={colors.primary} />
                        </Pressable>

                        <View style={styles.marca}>
                            <AppText variant="display" accessibilityRole="header" style={styles.nome}>Siedro</AppText>
                            <AppText variant="body" style={styles.slogan}>{t('login_tagline')}</AppText>
                        </View>

                        <View style={styles.palco}>
                            <Mascot size={MASCOTE} mood="still" pose="ola" style={styles.mascote} />
                            <View style={styles.cartao}>
                                {sessionExpired && !erro ? <InlineMessage tone="info" text={t('login_session_expired')} /> : null}
                                <InlineMessage text={erro} />
                                <TextField
                                    label={t('field_email')}
                                    icon="carta"
                                    placeholder={t('placeholder_email')}
                                    value={email}
                                    onChangeText={(v) => { setEmail(v); dismissSessionExpired(); }}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="email"
                                    textContentType="username"
                                    returnKeyType="next"
                                    onSubmitEditing={() => senhaRef.current?.focus()}
                                    editable={!loading}
                                />
                                <TextField
                                    ref={senhaRef}
                                    label={t('field_password')}
                                    icon="cadeado"
                                    value={password}
                                    onChangeText={setPassword}
                                    secure
                                    autoComplete="current-password"
                                    textContentType="password"
                                    returnKeyType="go"
                                    onSubmitEditing={entrar}
                                    editable={!loading}
                                />
                                <Button title={t('login_submit')} onPress={entrar} loading={loading} style={styles.entrar} />
                                <Button plain title={t('login_forgot')} onPress={() => navigation.navigate('ForgotPassword')} />
                            </View>
                        </View>

                        <View style={styles.cadastro}>
                            <AppText variant="callout" center style={styles.semConta}>{t('login_no_account')}</AppText>
                            <Button title={t('login_create')} variant="secondary" onPress={() => navigation.navigate('SignUp')} disabled={loading} />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const MASCOTE = 116;

const styles = StyleSheet.create({
    tela: { flex: 1 },
    conteudo: { flexGrow: 1, paddingHorizontal: screenPadding, justifyContent: 'center' },
    coluna: { width: '100%', maxWidth: 440, alignSelf: 'center' },
    idioma: {
        flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', minHeight: 44, paddingHorizontal: 16,
        borderRadius: radius.round, backgroundColor: colors.siteGlow,
    },
    marca: { marginTop: spacing.xxl, gap: spacing.xs },
    nome: { color: colors.primary, fontSize: 48, lineHeight: 52, letterSpacing: -1.2 },
    slogan: { color: colors.siteTextSecondary, maxWidth: 260 },
    palco: { marginTop: MASCOTE * 0.5 },
    mascote: { position: 'absolute', top: -MASCOTE * 0.62, right: spacing.l },
    cartao: {
        gap: spacing.l, padding: spacing.xxl, borderRadius: radius.l, backgroundColor: colors.siteBgTop,
        borderWidth: 1, borderColor: colors.siteBorder, boxShadow: '0px 12px 40px rgba(0, 102, 255, 0.10)',
    },
    entrar: { marginTop: spacing.xs },
    cadastro: { gap: spacing.m, marginTop: spacing.xxl },
    semConta: { color: colors.siteTextSecondary },
});
