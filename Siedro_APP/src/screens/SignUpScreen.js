import React, { useRef, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icone from '../components/icons/Icone';
import { useAuth } from '../context/AuthContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import ScreenContainer from '../components/ScreenContainer';
import { AppText, Avatar, Button, Glass, InlineMessage, TextField } from '../components/ui';
import { som } from '../utils/sons';
import { mensagemDeErro } from '../utils/erros';
import { emailValido, nomeValido, SENHA_MINIMA } from '../utils/validacao';
import { colors, spacing } from '../constants/theme';

export default function SignUpScreen({ navigation }) {
    const { signUp } = useAuth();
    const { t } = useAppLanguage();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [foto, setFoto] = useState(null);
    const [erros, setErros] = useState({});
    const [erroGeral, setErroGeral] = useState(null);
    const [loading, setLoading] = useState(false);
    const refs = { email: useRef(null), senha: useRef(null), confirmacao: useRef(null) };

    const escolherFoto = async () => {
        const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
        if (!resultado.canceled && resultado.assets[0]) setFoto(resultado.assets[0].uri);
    };

    const validar = () => {
        const e = {};
        if (!nomeValido(nome)) e.nome = t('validation_name');
        if (!emailValido(email)) e.email = t('validation_email');
        if (senha.length < SENHA_MINIMA) e.senha = t('validation_password_min', { n: SENHA_MINIMA });
        else if (senha !== confirmacao) e.confirmacao = t('validation_password_match');
        setErros(e);
        return Object.keys(e).length === 0;
    };

    const criarConta = async () => {
        setErroGeral(null);
        if (!validar()) return;
        setLoading(true);
        try {
            const pendente = await signUp(nome, email, senha);
            navigation.replace('VerifyEmail', {
                email: pendente?.email || email.trim(),
                foto,
                reenvioEmSegundos: pendente?.reenvioEmSegundos,
            });
        } catch (error) {
            setErroGeral(mensagemDeErro(error, t));
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScreenContainer keyboard>
            <AppText variant="callout" tone="secondary" center style={styles.intro}>{t('signup_subtitle')}</AppText>

            <Pressable
                onPress={() => { som('clique'); escolherFoto(); }}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel={foto ? t('signup_photo_change') : t('signup_photo_add')}
                style={styles.foto}
            >
                <View>
                    <Avatar uri={foto} name={nome} size={96} ring={colors.tile} />
                    <View style={styles.camera}><Icone name="camera" size={16} color={colors.onPrimary} /></View>
                </View>
                <AppText variant="subhead" weight={800} tone="accent">
                    {foto ? t('signup_photo_change') : `${t('signup_photo_add')} (${t('optional')})`}
                </AppText>
            </Pressable>

            <Glass strong padded contentStyle={styles.form}>
                <InlineMessage text={erroGeral} />
                <TextField label={t('field_name')} icon="pessoa" value={nome} onChangeText={setNome} error={erros.nome}
                    autoComplete="name" textContentType="name" autoCapitalize="words" returnKeyType="next"
                    onSubmitEditing={() => refs.email.current?.focus()} editable={!loading} />
                <TextField ref={refs.email} label={t('field_email')} icon="carta" placeholder={t('placeholder_email')} value={email}
                    onChangeText={setEmail} error={erros.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                    autoComplete="email" textContentType="emailAddress" returnKeyType="next"
                    onSubmitEditing={() => refs.senha.current?.focus()} editable={!loading} />
                <TextField ref={refs.senha} label={t('field_password')} icon="cadeado" value={senha} onChangeText={setSenha}
                    error={erros.senha} hint={t('password_hint', { n: SENHA_MINIMA })} secure autoComplete="new-password"
                    textContentType="newPassword" returnKeyType="next" onSubmitEditing={() => refs.confirmacao.current?.focus()} editable={!loading} />
                <TextField ref={refs.confirmacao} label={t('field_confirm_password')} icon="cadeado" value={confirmacao}
                    onChangeText={setConfirmacao} error={erros.confirmacao} secure autoComplete="new-password"
                    textContentType="newPassword" returnKeyType="done" onSubmitEditing={criarConta} editable={!loading} />
                <Button title={t('signup_submit')} onPress={criarConta} loading={loading} style={styles.botao} />
            </Glass>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    intro: { marginBottom: spacing.xl },
    foto: { alignItems: 'center', gap: spacing.m, marginBottom: spacing.xxl, alignSelf: 'center', minHeight: 44 },
    camera: {
        position: 'absolute', right: 0, bottom: 2, width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary,
        alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.tile,
    },
    form: { gap: spacing.l },
    botao: { marginTop: spacing.s },
});
