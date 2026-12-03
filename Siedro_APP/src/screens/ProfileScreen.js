import React, { useState } from 'react';
import { View, StyleSheet, Linking, Platform, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import CourseSheet from '../components/CourseSheet';
import {
    AppText, Avatar, Button, Glass, IconBadge, ListRow, ListSection, StatTile, TabScreen,
} from '../components/ui';
import Icone from '../components/icons/Icone';
import { LANGUAGE_NAMES } from '../i18n/translations';
import { resumoTrilha } from '../utils/trilha';
import { useCanInstall, promptInstall } from '../utils/pwaInstall';
import { showAlert } from '../utils/alert';
import { useEfeitosSonoros } from '../utils/sons';
import appConfig from '../../app.json';
import { colors, spacing } from '../constants/theme';

const SITE_URL = (process.env.EXPO_PUBLIC_SITE_URL || 'https://siedro.site').replace(/\/$/, '');

export default function ProfileScreen({ navigation }) {
    const { user, signOut } = useAuth();
    const { currentLanguage, currentLevel, dashboard } = useLanguage();
    const { t, appLang, formatNumber } = useAppLanguage();
    const podeInstalar = useCanInstall();
    const [cursoAberto, setCursoAberto] = useState(false);
    const [sonsLigados, setSonsLigados] = useEfeitosSonoros();

    const { concluidas, total } = resumoTrilha(dashboard?.roadmap || []);
    const versao = appConfig.expo?.version;
    const abrirSite = (caminho) => Linking.openURL(`${SITE_URL}${caminho}`);
    const externo = <Icone name="externo" size={18} color={colors.inkTertiary} />;

    const sair = () => {
        showAlert(t('profile_logout_confirm_title'), t('profile_logout_confirm_text'), [
            { text: t('cancel'), style: 'cancel' },
            { text: t('profile_logout'), style: 'destructive', onPress: signOut },
        ]);
    };

    return (
        <TabScreen title={t('profile_title')}>
            <Glass strong style={styles.secao} contentStyle={styles.cartao}>
                <LinearGradient colors={[colors.deep, colors.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.faixa} />
                <View style={styles.pessoa}>
                    <Avatar uri={user?.imagemPerfilUrl} name={user?.nome} size={84} ring={colors.tile} />
                    <AppText variant="title2" center numberOfLines={1} style={styles.nome}>{user?.nome}</AppText>
                    <AppText variant="subhead" tone="tertiary" center numberOfLines={1}>{user?.email}</AppText>
                    <Button
                        title={t('profile_edit')}
                        variant="secondary"
                        size="medium"
                        icon="editar"
                        fullWidth={false}
                        onPress={() => navigation.navigate('EditProfile')}
                        style={styles.editar}
                    />
                </View>
            </Glass>

            <View style={[styles.numeros, styles.secao]}>
                <StatTile icon="xp" tone="gold" value={formatNumber(Math.floor(user?.pontuacaoTotal || 0))} label={t('profile_stat_total_xp')} />
                <StatTile icon="medalha" tone="blue" value={currentLevel?.nome || '–'} label={t('home_stat_level')} />
                <StatTile icon="trilha" tone="green" value={dashboard ? `${concluidas}/${total}` : '–'} label={t('home_stat_phases')} />
            </View>

            <ListSection title={t('profile_section_preferences')}>
                <ListRow
                    leading={<IconBadge name="livro" tone="blue" />}
                    title={t('profile_course')}
                    value={currentLanguage?.nome}
                    accessory="chevron"
                    onPress={() => setCursoAberto(true)}
                />
                <ListRow
                    leading={<IconBadge name="idiomas" tone="sky" />}
                    title={t('app_language_title')}
                    value={LANGUAGE_NAMES[appLang]}
                    accessory="chevron"
                    onPress={() => navigation.navigate('AppLanguage')}
                />
                <ListRow
                    leading={<IconBadge name="som" tone="blue" />}
                    title={t('profile_sounds')}
                    accessibilityLabel={t('profile_sounds')}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: sonsLigados }}
                    accessory={(
                        <Switch
                            value={sonsLigados}
                            onValueChange={setSonsLigados}
                            trackColor={{ false: colors.locked, true: colors.primary }}
                            thumbColor={colors.onPrimary}
                            activeThumbColor={colors.onPrimary}
                            accessible={false}
                            importantForAccessibility="no"
                        />
                    )}
                    onPress={() => setSonsLigados(!sonsLigados)}
                />
                {Platform.OS === 'web' && podeInstalar ? (
                    <ListRow
                        leading={<IconBadge name="instalar" tone="navy" />}
                        title={t('profile_install')}
                        accessory="chevron"
                        onPress={promptInstall}
                    />
                ) : null}
            </ListSection>

            <ListSection title={t('profile_section_support')}>
                <ListRow leading={<IconBadge name="ajuda" tone="green" />} title={t('profile_help')} accessory={externo} onPress={() => abrirSite('/ajuda')} />
                <ListRow leading={<IconBadge name="conversa" tone="blue" />} title={t('profile_contact')} accessory={externo} onPress={() => abrirSite('/contato')} />
                <ListRow leading={<IconBadge name="escudo" tone="navy" />} title={t('profile_privacy')} accessory={externo} onPress={() => abrirSite('/privacidade')} />
                <ListRow leading={<IconBadge name="documento" tone="sky" />} title={t('profile_terms')} accessory={externo} onPress={() => abrirSite('/termos')} />
            </ListSection>

            <Button title={t('profile_logout')} variant="danger" icon="sair" onPress={sair} />
            {versao ? <AppText variant="footnote" tone="tertiary" center style={styles.versao}>{t('profile_version', { version: versao })}</AppText> : null}

            <CourseSheet visible={cursoAberto} onClose={() => setCursoAberto(false)} />
        </TabScreen>
    );
}

const styles = StyleSheet.create({
    secao: { marginBottom: spacing.section },
    cartao: { alignItems: 'center', paddingBottom: spacing.xl },
    faixa: { position: 'absolute', left: 0, right: 0, top: 0, height: 72 },
    pessoa: { alignItems: 'center', marginTop: 28, paddingHorizontal: spacing.xl, alignSelf: 'stretch' },
    nome: { marginTop: spacing.m },
    editar: { marginTop: spacing.l, alignSelf: 'center' },
    numeros: { flexDirection: 'row', gap: spacing.m },
    versao: { marginTop: spacing.l },
});
