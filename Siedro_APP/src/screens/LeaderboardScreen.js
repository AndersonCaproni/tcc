import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, RefreshControl, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withSpring, withTiming, Easing } from 'react-native-reanimated';
import Icone from '../components/icons/Icone';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import { api } from '../services/api';
import {
    AppText, Avatar, Carregando, EmptyState, Flag, Glass, IconBadge, ListRow, ListSection, Mascot, SegmentedControl, Sheet, TabScreen,
} from '../components/ui';
import { som } from '../utils/sons';
import { useReducedMotion } from '../components/ui/useAcessibilidade';
import { colors, podium, radius, spacing } from '../constants/theme';

const TODOS = 'all';
const ALTURAS = [132, 96, 72];

function Degrau({ item, lugar, atraso, formatNumber, t }) {
    const reduzido = useReducedMotion();
    const subir = useSharedValue(reduzido ? 1 : 0);
    const cor = podium[lugar - 1];
    const altura = ALTURAS[lugar - 1];

    useEffect(() => {
        if (reduzido) return;
        subir.set(0);
        subir.set(withDelay(atraso, withSpring(1, { duration: 550, dampingRatio: 0.7 })));
    }, [item?.usuarioId, item?.pontuacao, atraso, reduzido, subir]);

    const bloco = useAnimatedStyle(() => ({
        transform: [{ translateY: (1 - subir.get()) * (altura + 40) }],
        opacity: subir.get() > 0.02 ? 1 : 0,
    }));
    const pessoa = useAnimatedStyle(() => ({
        opacity: withTiming(subir.get() > 0.6 ? 1 : 0, { duration: 200 }),
        transform: [{ translateY: (1 - subir.get()) * 30 }],
    }));

    if (!item) return <View style={styles.degrau} />;

    return (
        <View style={styles.degrau} accessible accessibilityLabel={`${lugar}. ${item.nomeUsuario}, ${formatNumber(item.pontuacao)} XP`}>
            <Animated.View style={[styles.pessoa, pessoa]}>
                {lugar === 1 ? <Icone name="trofeu" tone="gold" size={32} style={styles.trofeu} /> : null}
                <Avatar uri={item.imagemPerfil} name={item.nomeUsuario} size={lugar === 1 ? 64 : 52} ring={cor.face} />
                <AppText variant="subhead" weight={800} numberOfLines={1} center style={styles.nomePodio}>
                    {item.isCurrentUser ? t('ranking_you_short') : item.nomeUsuario.split(' ')[0]}
                </AppText>
                <AppText variant="footnote" weight={900} tone="accent" numeric>{`${formatNumber(item.pontuacao)} XP`}</AppText>
            </Animated.View>
            <Animated.View style={[styles.bloco, { height: altura + 10 }, bloco]}>
                <View style={[styles.blocoLado, { backgroundColor: cor.lip }]} />
                <View style={[styles.blocoFace, { height: altura, backgroundColor: cor.face }]}>
                    <View style={styles.blocoBrilho} />
                    <AppText variant="title1" weight={900} style={{ color: cor.ink }}>{lugar}</AppText>
                </View>
            </Animated.View>
        </View>
    );
}

export default function LeaderboardScreen() {
    const { token } = useAuth();
    const { currentLanguage, currentLangId, currentLevel, languages, languageList } = useLanguage();
    const { t, formatNumber } = useAppLanguage();

    const [escopo, setEscopo] = useState('level');
    const [idiomaFiltro, setIdiomaFiltro] = useState(TODOS);
    const [menuAberto, setMenuAberto] = useState(false);
    const [dados, setDados] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);

    const carregar = useCallback(async () => {
        if (!token) return;
        setCarregando(true);
        setErro(false);
        try {
            let resposta;
            if (escopo === 'level') {
                if (!currentLevel?.id || !currentLangId) { setDados(null); return; }
                resposta = await api.getRankingPorNivel(token, currentLevel.id, currentLangId);
            } else {
                resposta = idiomaFiltro === TODOS
                    ? await api.getRankingGlobal(token)
                    : await api.getRankingGlobalPorIdioma(token, idiomaFiltro);
            }
            setDados(resposta);
        } catch (e) {
            setErro(true);
        } finally {
            setCarregando(false);
        }
    }, [token, escopo, idiomaFiltro, currentLevel?.id, currentLangId]);

    useEffect(() => { carregar(); }, [carregar]);

    const top = dados?.top || [];
    const resto = top.slice(3);
    const eu = top.find((i) => i.isCurrentUser) || dados?.usuarioLogado || null;
    const legenda = escopo === 'level'
        ? t('ranking_scope_caption_level', { course: currentLanguage?.nome || '', level: currentLevel?.nome || '' })
        : idiomaFiltro === TODOS ? t('ranking_filter_all_languages') : languages[idiomaFiltro]?.nome;

    let corpo;
    if (carregando && !dados) {
        corpo = <Carregando style={styles.carregando} />;
    } else if (erro) {
        corpo = <EmptyState title={t('ranking_load_error')} actionTitle={t('retry')} onAction={carregar} />;
    } else if (top.length === 0) {
        corpo = <Glass strong><EmptyState message={t('ranking_empty')} pose="trofeu" /></Glass>;
    } else {
        corpo = (
            <>
                <View style={styles.podio}>
                    <Degrau item={top[1]} lugar={2} atraso={120} formatNumber={formatNumber} t={t} />
                    <Degrau item={top[0]} lugar={1} atraso={0} formatNumber={formatNumber} t={t} />
                    <Degrau item={top[2]} lugar={3} atraso={220} formatNumber={formatNumber} t={t} />
                </View>

                <Glass strong padded style={styles.secao} contentStyle={styles.minhaPosicao}>
                    {eu && eu.pontuacao > 0 ? (
                        <>
                            <View style={styles.posicaoNumero}>
                                <AppText variant="title1" weight={900} tone="inverse" numeric>{eu.posicao}</AppText>
                            </View>
                            <View style={styles.flex}>
                                <AppText variant="headline">{t('ranking_your_position')}</AppText>
                                <AppText variant="footnote" tone="secondary">{t('ranking_among', { total: formatNumber(dados.totalUsuarios) })}</AppText>
                            </View>
                            <View style={styles.direita}>
                                <AppText variant="title3" weight={900} tone="accent" numeric>{formatNumber(eu.pontuacao)}</AppText>
                                <AppText variant="caption" tone="tertiary">XP</AppText>
                            </View>
                        </>
                    ) : (
                        <>
                            <Mascot size={64} pose="trofeu" />
                            <AppText variant="subhead" tone="secondary" style={styles.flex}>{t('ranking_not_ranked')}</AppText>
                        </>
                    )}
                </Glass>

                {resto.length > 0 ? (
                    <ListSection>
                        {resto.map((item) => (
                            <ListRow
                                key={item.usuarioId}
                                leading={
                                    <View style={styles.linhaInicio}>
                                        <AppText variant="callout" weight={900} tone="tertiary" numeric style={styles.numero}>{item.posicao}</AppText>
                                        <Avatar uri={item.imagemPerfil} name={item.nomeUsuario} size={40} />
                                    </View>
                                }
                                title={item.isCurrentUser ? `${item.nomeUsuario} (${t('ranking_you')})` : item.nomeUsuario}
                                highlighted={item.isCurrentUser}
                                value={`${formatNumber(item.pontuacao)} XP`}
                                accessibilityLabel={`${item.posicao}. ${item.nomeUsuario}, ${formatNumber(item.pontuacao)} XP`}
                            />
                        ))}
                    </ListSection>
                ) : null}
            </>
        );
    }

    return (
        <TabScreen
            title={t('ranking_title')}
            refreshControl={<RefreshControl refreshing={carregando && !!dados} onRefresh={carregar} tintColor={colors.primary} />}
        >
            <SegmentedControl
                value={escopo}
                onChange={setEscopo}
                options={[
                    { value: 'level', label: currentLevel ? t('ranking_scope_level', { level: currentLevel.nome }) : t('home_stat_level') },
                    { value: 'all', label: t('ranking_scope_all') },
                ]}
            />

            <View style={styles.filtro}>
                {escopo === 'all' ? (
                    <Pressable
                        onPress={() => { som('clique'); setMenuAberto(true); }}
                        accessibilityRole="button"
                        accessibilityLabel={`${t('ranking_filter_language')}: ${legenda}`}
                        style={({ pressed }) => [styles.botaoFiltro, pressed && { opacity: 0.6 }]}
                    >
                        {idiomaFiltro === TODOS
                            ? <Icone name="globo" size={18} color={colors.primary} />
                            : <Flag uri={languages[idiomaFiltro]?.bandeira} size={16} />}
                        <AppText variant="callout" weight={800} tone="accent">{legenda}</AppText>
                        <Icone name="chevron-baixo" size={16} color={colors.primary} />
                    </Pressable>
                ) : (
                    <AppText variant="footnote" tone="secondary">{legenda}</AppText>
                )}
            </View>

            {corpo}

            <Sheet visible={menuAberto} onClose={() => setMenuAberto(false)} title={t('ranking_filter_language')}>
                <ListSection style={styles.semMargem}>
                    <ListRow
                        leading={<IconBadge name="globo" tone="green" />}
                        title={t('ranking_filter_all_languages')}
                        accessory={idiomaFiltro === TODOS ? 'check' : null}
                        onPress={() => { setIdiomaFiltro(TODOS); setMenuAberto(false); }}
                    />
                    {languageList.map((idioma) => (
                        <ListRow
                            key={idioma.codigo}
                            leading={<Flag uri={idioma.bandeira} size={20} />}
                            title={idioma.nome}
                            accessory={idiomaFiltro === idioma.codigo ? 'check' : null}
                            onPress={() => { setIdiomaFiltro(idioma.codigo); setMenuAberto(false); }}
                        />
                    ))}
                </ListSection>
            </Sheet>
        </TabScreen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, gap: 2 },
    carregando: { marginTop: spacing.xl },
    filtro: { minHeight: 44, justifyContent: 'center', marginTop: spacing.m, marginBottom: spacing.s, paddingHorizontal: spacing.xs },
    botaoFiltro: { flexDirection: 'row', alignItems: 'center', gap: spacing.s, minHeight: 44, alignSelf: 'flex-start' },
    secao: { marginBottom: spacing.section },
    semMargem: { marginBottom: 0 },

    podio: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.s, marginTop: spacing.l, marginBottom: spacing.xl, overflow: 'hidden', paddingTop: 8 },
    degrau: { flex: 1, alignItems: 'center' },
    pessoa: { alignItems: 'center', marginBottom: spacing.s, gap: 2, maxWidth: '100%' },
    trofeu: { marginBottom: 2 },
    nomePodio: { marginTop: 6, maxWidth: '100%' },
    bloco: { alignSelf: 'stretch' },
    blocoLado: { position: 'absolute', left: 0, right: 0, top: 10, bottom: 0, borderTopLeftRadius: radius.m, borderTopRightRadius: radius.m },
    blocoFace: {
        borderTopLeftRadius: radius.m, borderTopRightRadius: radius.m, alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderBottomWidth: 0, borderColor: 'rgba(255,255,255,0.5)', overflow: 'hidden',
    },
    blocoBrilho: { position: 'absolute', top: 6, left: 10, right: 10, height: 10, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.35)' },

    minhaPosicao: { flexDirection: 'row', alignItems: 'center', gap: spacing.l },
    posicaoNumero: {
        minWidth: 52, height: 52, borderRadius: 18, paddingHorizontal: 8, backgroundColor: colors.primary,
        alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: colors.primaryLip,
    },
    direita: { alignItems: 'flex-end' },
    linhaInicio: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
    numero: { width: 26, textAlign: 'right' },
});
