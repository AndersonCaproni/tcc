import React, { useLayoutEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Icone from '../components/icons/Icone';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import ScreenContainer from '../components/ScreenContainer';
import { AppText, Avatar, Button, Glass, IconBadge, InlineMessage, ListRow, ListSection, TextField } from '../components/ui';
import { som } from '../utils/sons';
import { mensagemDeErro } from '../utils/erros';
import { nomeValido, SENHA_MINIMA } from '../utils/validacao';
import { colors, spacing } from '../constants/theme';

export default function EditProfileScreen({ navigation }) {
    const { user, updateProfile, updateProfileImage } = useAuth();
    const { t } = useAppLanguage();
    const [nome, setNome] = useState(user?.nome || '');
    const [trocarSenha, setTrocarSenha] = useState(false);
    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [erros, setErros] = useState({});
    const [aviso, setAviso] = useState(null);
    const [salvando, setSalvando] = useState(false);
    const [enviandoFoto, setEnviandoFoto] = useState(false);
    const refs = { nova: useRef(null), confirmacao: useRef(null) };

    const validar = () => {
        const e = {};
        if (!nomeValido(nome)) e.nome = t('validation_name');
        if (trocarSenha) {
            if (!senhaAtual) e.senhaAtual = t('validation_current_password');
            if (novaSenha.length < SENHA_MINIMA) e.novaSenha = t('validation_password_min', { n: SENHA_MINIMA });
            else if (novaSenha !== confirmacao) e.confirmacao = t('validation_password_match');
        }
        setErros(e);
        return Object.keys(e).length === 0;
    };

    const salvar = async () => {
        setAviso(null);
        if (!validar()) return;
        setSalvando(true);
        try {
            await updateProfile({
                nome: nome.trim(),
                currentPassword: trocarSenha ? senhaAtual : '',
                newPassword: trocarSenha ? novaSenha : '',
            });
            navigation.goBack();
        } catch (error) {
            setAviso({ tone: 'error', text: mensagemDeErro(error, t) });
        } finally {
            setSalvando(false);
        }
    };

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <Button plain title={t('save')} fullWidth={false} disabled={salvando} onPress={salvar} style={{ alignSelf: 'center' }} />
            ),
        });
    });

    const trocarFoto = async () => {
        const resultado = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7,
        });
        if (resultado.canceled || !resultado.assets[0]) return;
        setAviso(null);
        setEnviandoFoto(true);
        try {
            await updateProfileImage(resultado.assets[0].uri);
            setAviso({ tone: 'success', text: t('edit_photo_saved') });
        } catch (error) {
            setAviso({ tone: 'error', text: mensagemDeErro(error, t) });
        } finally {
            setEnviandoFoto(false);
        }
    };

    return (
        <ScreenContainer keyboard>
            <Pressable
                onPress={() => { som('clique'); trocarFoto(); }}
                disabled={enviandoFoto}
                accessibilityRole="button"
                accessibilityLabel={t('edit_change_photo')}
                style={styles.foto}
            >
                <View style={enviandoFoto && { opacity: 0.5 }}>
                    <Avatar uri={user?.imagemPerfilUrl} name={nome} size={96} ring={colors.tile} />
                    <View style={styles.camera}><Icone name="camera" size={16} color={colors.onPrimary} /></View>
                </View>
                <AppText variant="subhead" weight={800} tone="accent">{t('edit_change_photo')}</AppText>
            </Pressable>

            {aviso ? <InlineMessage tone={aviso.tone} text={aviso.text} style={styles.aviso} /> : null}

            <View style={styles.bloco}>
                <AppText variant="headline" style={styles.tituloSecao} accessibilityRole="header">{t('field_name')}</AppText>
                <TextField
                    accessibilityLabel={t('field_name')}
                    icon="pessoa"
                    value={nome}
                    onChangeText={setNome}
                    error={erros.nome}
                    autoComplete="name"
                    textContentType="name"
                    autoCapitalize="words"
                    returnKeyType="done"
                    onSubmitEditing={salvar}
                />
            </View>

            <ListSection title={t('field_email')} footer={t('edit_email_locked')}>
                <ListRow leading={<IconBadge name="carta" tone="navy" />} title={user?.email} />
            </ListSection>

            <ListSection title={t('edit_section_password')}>
                <ListRow
                    leading={<IconBadge name="chave" tone="gold" />}
                    title={trocarSenha ? t('cancel') : t('edit_change_password')}
                    accessory={trocarSenha ? null : 'chevron'}
                    onPress={() => { setTrocarSenha((v) => !v); setErros({}); }}
                />
            </ListSection>

            {trocarSenha ? (
                <Glass strong padded style={styles.bloco} contentStyle={styles.senhas}>
                    <TextField
                        label={t('edit_current_password')}
                        value={senhaAtual}
                        onChangeText={setSenhaAtual}
                        error={erros.senhaAtual}
                        secure
                        autoComplete="current-password"
                        textContentType="password"
                        returnKeyType="next"
                        onSubmitEditing={() => refs.nova.current?.focus()}
                    />
                    <TextField
                        ref={refs.nova}
                        label={t('edit_new_password')}
                        value={novaSenha}
                        onChangeText={setNovaSenha}
                        error={erros.novaSenha}
                        hint={t('password_hint', { n: SENHA_MINIMA })}
                        secure
                        autoComplete="new-password"
                        textContentType="newPassword"
                        returnKeyType="next"
                        onSubmitEditing={() => refs.confirmacao.current?.focus()}
                    />
                    <TextField
                        ref={refs.confirmacao}
                        label={t('edit_confirm_password')}
                        value={confirmacao}
                        onChangeText={setConfirmacao}
                        error={erros.confirmacao}
                        secure
                        autoComplete="new-password"
                        textContentType="newPassword"
                        returnKeyType="done"
                        onSubmitEditing={salvar}
                    />
                </Glass>
            ) : null}
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    foto: { alignItems: 'center', gap: spacing.m, marginBottom: spacing.xxl, alignSelf: 'center', minHeight: 44 },
    camera: {
        position: 'absolute', right: 0, bottom: 2, width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary,
        alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.tile,
    },
    aviso: { marginBottom: spacing.l },
    bloco: { marginBottom: spacing.section },
    tituloSecao: { marginBottom: spacing.m, marginLeft: spacing.xs },
    senhas: { gap: spacing.l },
});
