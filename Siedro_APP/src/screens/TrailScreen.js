import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import Animated, { useSharedValue, FadeInDown, FadeOutDown, Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icone from '../components/icons/Icone';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import {
    AppText, Carregando, EmptyState, Flag, Glass, InlineMessage, LevelMedal, ProgressBar, TabScreen,
} from '../components/ui';
import TrailMap from '../components/map/TrailMap';
import { estrelasDaFase } from '../components/map/layoutMapa';
import { agruparPorNivel, resumoTrilha } from '../utils/trilha';
import { colors, screenPadding, spacing } from '../constants/theme';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const AVISO_ENTRA = FadeInDown.duration(260).easing(EASE_OUT);
const AVISO_SAI = FadeOutDown.duration(200).easing(EASE_OUT);

export default function TrailScreen({ navigation }) {
    const { currentLanguage, currentLangId, niveis, dashboard, dashboardError, refreshDashboard } = useLanguage();
    const { user } = useAuth();
    const { t } = useAppLanguage();
    const { height: alturaTela } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const focado = useIsFocused();
    const scrollY = useSharedValue(0);
    const scrollRef = useRef(null);
    const [largura, setLargura] = useState(0);
    const [topoMapa, setTopoMapa] = useState(0);
    const [aviso, setAviso] = useState(false);

    const roadmap = dashboard?.roadmap || [];
    const grupos = useMemo(() => agruparPorNivel(roadmap, niveis), [roadmap, niveis]);
    const { concluidas, total, ativa } = resumoTrilha(roadmap);
    const mundoAtual = grupos.findIndex((g) => g.fases.some((f) => f.status === 'active'));
    const grupoAtual = grupos[mundoAtual >= 0 ? mundoAtual : grupos.length - 1];
    const faltam = grupoAtual ? grupoAtual.total - grupoAtual.concluidas : 0;
    const dificuldades = useMemo(() => Object.fromEntries(niveis.map((n) => [n.ordem, n.dificuldade])), [niveis]);
    const estrelas = roadmap.reduce((soma, f) => soma + estrelasDaFase(f, dificuldades[f.level]), 0);

    useFocusEffect(useCallback(() => {
        if (!ativa || !largura) return undefined;
        const indice = roadmap.indexOf(ativa);
        const timer = setTimeout(() => {
            const portaisAntes = grupos.findIndex((g) => g.fases.includes(ativa)) + 1;
            const y = topoMapa + 24 + portaisAntes * 176 + indice * 172 + 86;
            scrollRef.current?.scrollTo({ y: Math.max(0, y - alturaTela / 2), animated: true });
        }, 250);
        return () => clearTimeout(timer);
    }, [ativa?.id, largura, topoMapa, alturaTela]));

    useEffect(() => {
        if (!aviso) return undefined;
        const timer = setTimeout(() => setAviso(false), 2500);
        return () => clearTimeout(timer);
    }, [aviso]);

    let corpo;
    if (dashboardError && !dashboard) {
        corpo = <EmptyState title={t('home_load_error')} actionTitle={t('retry')} onAction={refreshDashboard} />;
    } else if (!dashboard) {
        corpo = <Carregando style={styles.carregando} />;
    } else if (roadmap.length === 0) {
        corpo = <EmptyState message={t('trail_empty')} />;
    } else {
        corpo = (
            <>
                <Glass strong padded style={styles.resumo}>
                    <View style={styles.resumoTopo}>
                        <LevelMedal color={grupoAtual?.nivel?.corHex} size={52} />
                        <View style={styles.flex}>
                            <AppText variant="caption" weight={900} tone="tertiary" uppercase style={styles.espacado}>
                                {t('map_world_of', { n: (mundoAtual >= 0 ? mundoAtual : grupos.length - 1) + 1, total: grupos.length })}
                            </AppText>
                            <AppText variant="title2" numberOfLines={1}>{grupoAtual?.nivel?.nome}</AppText>
                        </View>
                        <View style={styles.estrelas} accessible accessibilityLabel={t('map_stars_a11y', { n: estrelas, total: total * 3 })}>
                            <Icone name="estrela" tone="gold" size={22} />
                            <AppText variant="headline" weight={900} numeric>{estrelas}</AppText>
                        </View>
                    </View>
                    <ProgressBar
                        value={grupoAtual ? grupoAtual.concluidas / grupoAtual.total : 0}
                        color={colors.primary}
                        style={styles.barra}
                        accessibilityLabel={t('trail_level_count_long', { done: grupoAtual?.concluidas || 0, total: grupoAtual?.total || 0 })}
                    />
                    <AppText variant="footnote" tone="secondary">
                        {ativa
                            ? (faltam > 1 ? t('map_phases_left', { n: faltam }) : t('map_last_phase_world'))
                            : t('home_course_done_text', { course: currentLanguage?.nome || '' })}
                        {'  ·  '}
                        {t('trail_subtitle_short', { done: concluidas, total })}
                    </AppText>
                </Glass>

                <View
                    style={styles.mapa}
                    onLayout={(e) => {
                        setLargura(e.nativeEvent.layout.width);
                        setTopoMapa(e.nativeEvent.layout.y + insets.top + spacing.l);
                    }}
                >
                    {largura ? (
                        <TrailMap
                            grupos={grupos}
                            niveis={niveis}
                            roadmap={roadmap}
                            scrollY={scrollY}
                            topoMapa={topoMapa}
                            alturaTela={alturaTela}
                            largura={largura}
                            focado={focado}
                            chaveCurso={user ? `${user.id}_${currentLangId}` : null}
                            onOpen={(fase) => navigation.navigate('Exercise', { faseId: fase.id, faseTitle: fase.title })}
                            onLocked={() => setAviso(true)}
                            t={t}
                        />
                    ) : null}
                </View>
            </>
        );
    }

    return (
        <TabScreen
            scrollRef={scrollRef}
            scrollY={scrollY}
            compactTitle={t('trail_title')}
            overlay={aviso ? (
                <Animated.View entering={AVISO_ENTRA} exiting={AVISO_SAI} style={styles.toast}>
                    <InlineMessage tone="info" icon="cadeado" text={t('map_locked_toast')} />
                </Animated.View>
            ) : null}
            header={(
                <View style={styles.cabecalho}>
                    <Flag uri={currentLanguage?.bandeira} size={26} />
                    <AppText variant="display" accessibilityRole="header" numberOfLines={1} style={styles.flex}>{t('trail_title')}</AppText>
                </View>
            )}
        >
            {corpo}
        </TabScreen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    cabecalho: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
    carregando: { marginTop: spacing.xl },
    resumo: { marginBottom: spacing.l },
    resumoTopo: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
    espacado: { letterSpacing: 1 },
    estrelas: {
        flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, minHeight: 36,
        borderRadius: 18, backgroundColor: colors.goldTint,
    },
    barra: { marginTop: spacing.l, marginBottom: spacing.s },
    toast: { width: '100%', maxWidth: 480, boxShadow: '0px 10px 30px rgba(11, 58, 140, 0.2)', borderRadius: 16 },
    mapa: { marginHorizontal: -screenPadding },
});
