import React, { useState } from 'react';
import { View, Pressable, StyleSheet, RefreshControl } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Icone from '../components/icons/Icone';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import CourseSheet from '../components/CourseSheet';
import {
    AppText, Button, Carregando, Chip, EmptyState, Flag, Glass, IconBadge, ListRow, ListSection, Mascot, ProgressBar, StatTile, TabScreen,
} from '../components/ui';
import { som } from '../utils/sons';
import { useReducedMotion } from '../components/ui/useAcessibilidade';
import { resumoTrilha, posicaoNoNivel } from '../utils/trilha';
import { colors, radius, shadows, spacing } from '../constants/theme';

const MOLA = { duration: 400, dampingRatio: 0.8 };

function CartaoProximaFase({ fase, posicao, nomeNivel, iniciou, onPress, t }) {
    const reduzido = useReducedMotion();
    const [tamanho, setTamanho] = useState({ w: 1, h: 1 });
    const rx = useSharedValue(0);
    const ry = useSharedValue(0);
    const escala = useSharedValue(1);
    const [apertado, setApertado] = useState(false);

    const inclinar = (e) => {
        setApertado(true);
        if (reduzido) return;
        const { locationX, locationY } = e.nativeEvent;
        ry.set(withSpring(((locationX / tamanho.w) - 0.5) * 14, MOLA));
        rx.set(withSpring(-((locationY / tamanho.h) - 0.5) * 14, MOLA));
        escala.set(withSpring(0.98, MOLA));
    };
    const soltar = () => {
        setApertado(false);
        rx.set(withSpring(0, MOLA));
        ry.set(withSpring(0, MOLA));
        escala.set(withSpring(1, MOLA));
    };

    const estilo3d = useAnimatedStyle(() => ({
        transform: [{ perspective: 900 }, { rotateX: `${rx.get()}deg` }, { rotateY: `${ry.get()}deg` }, { scale: escala.get() }],
    }));

    const textoBotao = iniciou ? t('home_continue') : t('home_start');

    return (
        <Pressable
            onPress={(e) => { som('clique'); onPress?.(e); }}
            onPressIn={inclinar}
            onPressOut={soltar}
            onLayout={(e) => setTamanho({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
            accessibilityRole="button"
            accessibilityLabel={`${fase.title}. ${t('phase_of', { n: posicao.indice, total: posicao.total })}. ${textoBotao}`}
            style={styles.heroEspaco}
        >
            <Animated.View style={[styles.hero, estilo3d]}>
                <LinearGradient colors={[colors.deep, colors.deepMid, colors.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                <View style={[styles.bolha, styles.bolhaA]} />
                <View style={[styles.bolha, styles.bolhaB]} />
                <Mascot size={108} mood="idle" pose="andando" style={styles.heroMascote} />

                <View style={styles.heroTextos}>
                    <View style={styles.heroEtiqueta}>
                        <AppText variant="caption" weight={900} tone="inverse" uppercase style={styles.espacado}>
                            {t('phase_of', { n: posicao.indice, total: posicao.total })} · {nomeNivel}
                        </AppText>
                    </View>
                    <AppText variant="title1" tone="inverse" numberOfLines={2}>{fase.title}</AppText>
                </View>

                <ProgressBar
                    value={posicao.total ? posicao.concluidas / posicao.total : 0}
                    color={colors.gold}
                    track="rgba(255,255,255,0.22)"
                    style={styles.heroBarra}
                    accessibilityLabel={t('home_level_progress', { done: posicao.concluidas, total: posicao.total })}
                />
                <AppText variant="footnote" style={styles.heroLegenda}>
                    {t('home_level_progress', { done: posicao.concluidas, total: posicao.total })}
                </AppText>

                <Button title={textoBotao} variant="light" icon="jogar" decorativo pressionado={apertado} style={styles.heroBotao} />
            </Animated.View>
        </Pressable>
    );
}

export default function HomeScreen({ navigation }) {
    const { user } = useAuth();
    const {
        currentLanguage, currentLevel, niveis, dashboard, dashboardLoading, dashboardError, refreshDashboard,
    } = useLanguage();
    const { t, formatNumber, formatRelative } = useAppLanguage();
    const [cursoAberto, setCursoAberto] = useState(false);

    const roadmap = dashboard?.roadmap || [];
    const { concluidas, total, ativa } = resumoTrilha(roadmap);
    const posicao = posicaoNoNivel(roadmap, ativa);
    const nomeNivel = dashboard?.nivelNome || currentLevel?.nome || '';
    const xpIdioma = Math.floor(dashboard?.xpIdioma || 0);
    const primeiroNome = (user?.nome || '').trim().split(/\s+/)[0] || '';
    const conquistas = dashboard?.conquistas || [];

    const indiceAtiva = ativa ? roadmap.indexOf(ativa) : -1;
    const proximas = indiceAtiva >= 0 ? roadmap.slice(indiceAtiva + 1, indiceAtiva + 4) : [];

    const abrirFase = (fase) => navigation.navigate('Exercise', { faseId: fase.id, faseTitle: fase.title });

    const cabecalho = (
        <View>
            <View style={styles.atalhos}>
                <Chip
                    onPress={() => setCursoAberto(true)}
                    accessibilityLabel={`${t('course_sheet_title')}: ${currentLanguage?.nome || ''}`}
                    accessibilityHint={t('home_course_switch_a11y')}
                >
                    <Flag uri={currentLanguage?.bandeira} size={18} />
                    <AppText variant="callout" weight={800} numberOfLines={1} style={styles.chipCurso}>{currentLanguage?.nome || ' '}</AppText>
                    <Icone name="chevron-baixo" size={16} color={colors.primary} />
                </Chip>
                <Chip label={formatNumber(xpIdioma)} accessibilityLabel={t('home_xp_a11y', { xp: formatNumber(xpIdioma) })}>
                    <Icone name="xp" tone="gold" size={22} />
                </Chip>
            </View>
            <AppText variant="display" accessibilityRole="header" numberOfLines={2}>
                {primeiroNome ? t('home_greeting', { name: primeiroNome }) : t('tab_home')}
            </AppText>
            <AppText variant="callout" tone="secondary" style={styles.subtitulo}>{t('home_greeting_sub')}</AppText>
        </View>
    );

    let corpo;
    if (dashboardError && !dashboard) {
        corpo = <EmptyState title={t('home_load_error')} actionTitle={t('retry')} onAction={refreshDashboard} />;
    } else if (!dashboard) {
        corpo = <Carregando style={styles.carregando} />;
    } else {
        corpo = (
            <>
                {ativa ? (
                    <CartaoProximaFase
                        fase={ativa}
                        posicao={posicao}
                        nomeNivel={nomeNivel}
                        iniciou={concluidas > 0}
                        onPress={() => abrirFase(ativa)}
                        t={t}
                    />
                ) : total > 0 ? (
                    <Glass strong padded style={styles.secao}>
                        <View style={styles.concluido}>
                            <Mascot size={84} mood="idle" pose="trofeu" />
                            <View style={styles.flex}>
                                <AppText variant="title2">{t('home_course_done_title')}</AppText>
                                <AppText variant="subhead" tone="secondary">{t('home_course_done_text', { course: currentLanguage?.nome || '' })}</AppText>
                            </View>
                        </View>
                        <Button title={t('home_view_trail')} variant="secondary" onPress={() => navigation.navigate('Trail')} style={styles.concluidoBotao} />
                    </Glass>
                ) : (
                    <Glass strong style={styles.secao}><EmptyState message={t('home_no_phases')} /></Glass>
                )}

                <View style={[styles.numeros, styles.secao]}>
                    <StatTile icon="progresso" tone="blue" value={`${dashboard.progresso}%`} label={t('home_stat_progress')} />
                    <StatTile icon="trilha" tone="green" value={`${concluidas}/${total}`} label={t('home_stat_phases')} />
                    <StatTile icon="medalha" tone="gold" value={nomeNivel || '–'} label={t('home_stat_level')} />
                </View>

                {conquistas.length === 0 && proximas.length > 0 ? (
                    <ListSection title={t('home_up_next')}>
                        {proximas.map((fase) => (
                            <ListRow
                                key={fase.id}
                                leading={<IconBadge name="cadeado" tone="navy" size={36} />}
                                title={fase.title}
                                subtitle={niveis.find((n) => n.ordem === fase.level)?.nome}
                            />
                        ))}
                    </ListSection>
                ) : null}

                <ListSection title={t('home_recent')}>
                    {conquistas.length === 0 ? (
                        <ListRow leading={<IconBadge name="conversa" tone="sky" size={36} />} title={t('home_recent_empty')} titleLines={3} />
                    ) : (
                        conquistas.map((item, i) => {
                            const acertou = item.acertou ?? (item.pontuacao > 0);
                            return (
                                <ListRow
                                    key={`${item.dataConquista}-${i}`}
                                    leading={<IconBadge name={acertou ? 'check' : 'fechar'} tone={acertou ? 'green' : 'red'} size={36} />}
                                    title={item.pergunta}
                                    subtitle={`${item.nomeFase} · ${formatRelative(item.dataConquista)}`}
                                    value={item.pontuacao > 0 ? (
                                        <View style={styles.xp}><AppText variant="footnote" weight={900} tone="gold" numeric>{`+${formatNumber(item.pontuacao)}`}</AppText></View>
                                    ) : null}
                                    accessory="chevron"
                                    accessibilityLabel={`${acertou ? t('answer_correct') : t('answer_wrong')}: ${item.pergunta}`}
                                    onPress={() => navigation.navigate('AchievementDetail', { conquista: item })}
                                />
                            );
                        })
                    )}
                </ListSection>
            </>
        );
    }

    return (
        <TabScreen
            header={cabecalho}
            compactTitle={currentLanguage?.nome || t('tab_home')}
            refreshControl={<RefreshControl refreshing={dashboardLoading && !!dashboard} onRefresh={refreshDashboard} tintColor={colors.primary} />}
        >
            {corpo}
            <CourseSheet visible={cursoAberto} onClose={() => setCursoAberto(false)} />
        </TabScreen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, gap: 4 },
    atalhos: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl, gap: spacing.m },
    chipCurso: { maxWidth: 170 },
    subtitulo: { marginTop: spacing.xs },
    carregando: { marginTop: spacing.xl },
    secao: { marginBottom: spacing.section },
    espacado: { letterSpacing: 0.8 },

    heroEspaco: { marginBottom: spacing.section },
    hero: { borderRadius: radius.xl, padding: spacing.xxl, overflow: 'hidden', boxShadow: shadows.floating },
    bolha: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
    bolhaA: { width: 220, height: 220, right: -70, top: -90 },
    bolhaB: { width: 140, height: 140, left: -50, bottom: -60 },
    heroMascote: { position: 'absolute', right: 6, top: 6 },
    heroTextos: { paddingRight: 96, gap: spacing.s, minHeight: 96 },
    heroEtiqueta: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
    heroBarra: { marginTop: spacing.l },
    heroLegenda: { color: 'rgba(255,255,255,0.88)', marginTop: spacing.s },
    heroBotao: { marginTop: spacing.xl },

    numeros: { flexDirection: 'row', gap: spacing.m },
    concluido: { flexDirection: 'row', alignItems: 'center', gap: spacing.l },
    concluidoBotao: { marginTop: spacing.l },
    xp: { backgroundColor: colors.goldTint, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
});
