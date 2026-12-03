import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useAppLanguage } from '../context/AppLanguageContext';
import ScreenContainer from '../components/ScreenContainer';
import { AppText, Button, Glass, InlineMessage, Mascot, TextField } from '../components/ui';
import { api } from '../services/api';
import { mensagemDeErro } from '../utils/erros';
import { emailValido } from '../utils/validacao';
import { spacing } from '../constants/theme';

export default function ForgotPasswordScreen({ navigation }) {
    const { t } = useAppLanguage();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState(null);
    const [enviado, setEnviado] = useState(false);

    const enviar = async () => {
        setErro(null);
        if (!emailValido(email)) { setErro(t('validation_email')); return; }
        setLoading(true);
        try {
            await api.forgotPassword(email.trim());
            setEnviado(true);
        } catch (error) {
            setErro(mensagemDeErro(error, t));
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScreenContainer keyboard contentStyle={styles.centro}>
            <Mascot size={128} mood={enviado ? 'jump' : 'idle'} pose={enviado ? 'comemorando' : 'carta'} style={styles.mascote} />
            {enviado ? (
                <Glass strong padded contentStyle={styles.form}>
                    <AppText variant="title2" center>{t('forgot_sent_title')}</AppText>
                    <AppText variant="callout" tone="secondary" center>{t('forgot_sent_text', { email: email.trim() })}</AppText>
                    <Button title={t('forgot_back_login')} onPress={() => navigation.goBack()} style={styles.botao} />
                </Glass>
            ) : (
                <Glass strong padded contentStyle={styles.form}>
                    <AppText variant="callout" tone="secondary">{t('forgot_text')}</AppText>
                    <InlineMessage text={erro} />
                    <TextField label={t('field_email')} icon="carta" placeholder={t('placeholder_email')} value={email} onChangeText={setEmail}
                        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"
                        textContentType="emailAddress" returnKeyType="send" onSubmitEditing={enviar} editable={!loading} />
                    <Button title={t('forgot_submit')} icon="enviar" onPress={enviar} loading={loading} />
                </Glass>
            )}
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    centro: { justifyContent: 'center' },
    mascote: { alignSelf: 'center', marginBottom: spacing.xl },
    form: { gap: spacing.l },
    botao: { marginTop: spacing.s },
});
