import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import ScreenContainer from '../components/ScreenContainer';
import { AppText, Button, Glass, InlineMessage, Mascot, TextField } from '../components/ui';
import { mensagemDeErro } from '../utils/erros';
import { showAlert } from '../utils/alert';
import { CODIGO_TAMANHO, REENVIO_PADRAO_SEGUNDOS } from '../utils/validacao';
import { fonts, spacing } from '../constants/theme';

export default function VerifyEmailScreen({ route, navigation }) {
    const { confirmEmail, resendConfirmation } = useAuth();
    const { t } = useAppLanguage();
    const email = route.params?.email || '';
    const foto = route.params?.foto || null;
    const veioDoCadastro = route.params?.reenvioEmSegundos != null;

    const [codigo, setCodigo] = useState('');
    const [loading, setLoading] = useState(false);
    const [reenviando, setReenviando] = useState(false);
    const [erro, setErro] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [espera, setEspera] = useState(veioDoCadastro ? route.params.reenvioEmSegundos || REENVIO_PADRAO_SEGUNDOS : 0);
    const enviando = useRef(false);

    useEffect(() => {
        if (espera <= 0) return undefined;
        const timer = setTimeout(() => setEspera((s) => s - 1), 1000);
        return () => clearTimeout(timer);
    }, [espera]);

    const confirmar = async (valor = codigo) => {
        if (enviando.current) return;
        setErro(null);
        setAviso(null);
        if (valor.length !== CODIGO_TAMANHO) { setErro(t('verify_code_invalid', { n: CODIGO_TAMANHO })); return; }
        enviando.current = true;
        setLoading(true);
        try {
            const { fotoEnviada } = await confirmEmail(email, valor, foto);
            if (!fotoEnviada) showAlert(t('verify_title'), t('signup_photo_failed'), [{ text: t('ok') }]);
        } catch (error) {
            setErro(mensagemDeErro(error, t));
            setCodigo('');
            setLoading(false);
        } finally {
            enviando.current = false;
        }
    };

    const aoDigitar = (texto) => {
        const digitos = texto.replace(/\D/g, '').slice(0, CODIGO_TAMANHO);
        setCodigo(digitos);
        if (digitos.length === CODIGO_TAMANHO) confirmar(digitos);
    };

    const reenviar = async () => {
        setErro(null);
        setAviso(null);
        setReenviando(true);
        try {
            const resposta = await resendConfirmation(email);
            setAviso(t('verify_resent', { email }));
            setEspera(resposta?.reenvioEmSegundos || REENVIO_PADRAO_SEGUNDOS);
        } catch (error) {
            setErro(mensagemDeErro(error, t));
        } finally {
            setReenviando(false);
        }
    };

    return (
        <ScreenContainer keyboard contentStyle={styles.centro}>
            <Mascot size={128} mood="idle" pose="carta" style={styles.mascote} />
            <Glass strong padded contentStyle={styles.form}>
                <AppText variant="title2" center>{t('verify_heading')}</AppText>
                <AppText variant="callout" tone="secondary" center>{t('verify_text', { email, n: CODIGO_TAMANHO })}</AppText>
                <InlineMessage text={erro} />
                <InlineMessage tone="success" text={aviso} />
                <TextField
                    label={t('verify_code_label')}
                    icon="cadeado"
                    value={codigo}
                    onChangeText={aoDigitar}
                    placeholder={'0'.repeat(CODIGO_TAMANHO)}
                    keyboardType="number-pad"
                    inputMode="numeric"
                    maxLength={CODIGO_TAMANHO}
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={() => confirmar()}
                    editable={!loading}
                    hint={t('verify_hint')}
                    inputStyle={styles.codigo}
                />
                <Button title={t('verify_submit')} onPress={() => confirmar()} loading={loading} style={styles.botao} />
                <Button
                    plain
                    title={espera > 0 ? t('verify_resend_in', { n: espera }) : t('verify_resend')}
                    onPress={reenviar}
                    disabled={espera > 0 || reenviando || loading}
                />
                <Button plain sound="voltar" title={t('forgot_back_login')} onPress={() => navigation.navigate('Login')} disabled={loading} />
            </Glass>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    centro: { justifyContent: 'center' },
    mascote: { alignSelf: 'center', marginBottom: spacing.xl },
    form: { gap: spacing.l },
    codigo: { fontFamily: fonts[800], fontSize: 24, letterSpacing: 8 },
    botao: { marginTop: spacing.s },
});
