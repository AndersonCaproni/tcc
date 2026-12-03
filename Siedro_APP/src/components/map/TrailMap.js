import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue, useAnimatedStyle, withTiming, withSequence, withRepeat, withDelay, interpolate, Easing,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icone from '../icons/Icone';
import { AppText, Glass, LevelMedal, Mascot, tocar } from '../ui';
import { som } from '../../utils/sons';
import { useReducedMotion } from '../ui/useAcessibilidade';
import { Faixas, Ilhas, Nuvens, Estrada } from './MapScenery';
import MapNode from './MapNode';
import { calcularMapa, estrelasDaFase } from './layoutMapa';
import { colors, fonts, radius, spacing } from '../../constants/theme';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const MASCOTE = 76;

function posicaoMascote(fase, largura) {
    const lado = fase.x > largura / 2 ? -1 : 1;
    return { x: fase.x + lado * 80 - MASCOTE / 2, y: fase.y - MASCOTE / 2 - 12 };
}

function Placa({ mundo, t }) {
    const bloqueado = mundo.fases.every((f) => f.status === 'locked');
    const completo = mundo.concluidas === mundo.total;
    return (
        <View style={[styles.placa, { top: mundo.yPortal - 48 }]} pointerEvents="none">
            <Glass strong radius={radius.l} floating contentStyle={styles.placaConteudo} style={bloqueado && styles.placaBloqueada}>
                <LevelMedal color={mundo.nivel?.corHex} size={46} icon={completo ? 'trofeu' : bloqueado ? 'cadeado' : 'medalha'} />
                <View style={styles.flex}>
                    <AppText variant="caption" weight={900} tone="tertiary" uppercase style={styles.espacado}>
                        {t('map_world', { n: mundo.indice + 1 })}
                    </AppText>
                    <AppText variant="title3" weight={900} numberOfLines={1}>{mundo.nivel?.nome || t('level_name', { name: mundo.ordem })}</AppText>
                    <AppText variant="footnote" tone="secondary" numberOfLines={2}>
                        {bloqueado ? t('map_world_locked') : t('trail_level_count_long', { done: mundo.concluidas, total: mundo.total })}
                    </AppText>
                </View>
                {completo ? <Icone name="acerto" tone="green" size={28} /> : null}
            </Glass>
        </View>
    );
}

const BALAO = 176;

function BalaoJogar({ fase, nome, acao, largura, onPress }) {
    const reduzido = useReducedMotion();
    const y = useSharedValue(0);
    useEffect(() => {
        if (reduzido) return;
        y.set(withRepeat(withSequence(
            withTiming(5, { duration: 700, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        ), -1));
    }, [reduzido, y]);
    const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

    const esquerda = Math.min(Math.max(fase.x - BALAO / 2, 8), largura - BALAO - 8);
    const seta = fase.x - esquerda - 8;

    return (
        <Animated.View style={[styles.balao, { left: esquerda, top: fase.y + (fase.chefe ? 44 + 11 : 41 + 9) + 12 }, estilo]}>
            <Pressable onPress={() => { som('clique'); onPress?.(); }} accessibilityRole="button" accessibilityLabel={`${acao}: ${nome}`} hitSlop={6}>
                <View style={styles.balaoCaixa}>
                    <AppText variant="footnote" weight={800} center numberOfLines={2}>{nome}</AppText>
                    <View style={styles.balaoAcao}>
                        <Icone name="jogar" size={14} color={colors.goldInk} />
                        <AppText style={styles.balaoTexto}>{acao}</AppText>
                    </View>
                </View>
                <View style={[styles.balaoSeta, { left: seta }]} />
            </Pressable>
        </Animated.View>
    );
}

export default function TrailMap({
    grupos, niveis, roadmap, scrollY, topoMapa, alturaTela, largura, onOpen, chaveCurso, focado, t, onLocked,
}) {
    const reduzido = useReducedMotion();
    const mapa = useMemo(() => calcularMapa(grupos, largura), [grupos, largura]);
    const indiceAtual = mapa.fases.findIndex((f) => f.status === 'active');
    const atual = indiceAtual >= 0 ? mapa.fases[indiceAtual] : mapa.fases[mapa.fases.length - 1];
    const iniciouCurso = roadmap.some((f) => f.status === 'done');
    const dificuldadePorOrdem = useMemo(() => Object.fromEntries((niveis || []).map((n) => [n.ordem, n.dificuldade])), [niveis]);

    const mx = useSharedValue(0);
    const my = useSharedValue(0);
    const pulo = useSharedValue(0);
    const [festa, setFesta] = useState(null);
    const ultimoAnimado = useRef(null);

    useEffect(() => {
        if (!atual || !focado || !chaveCurso) return;
        const alvo = posicaoMascote(atual, largura);
        const chave = `@siedro_trilha_vista_${chaveCurso}`;
        let cancelado = false;

        (async () => {
            let vista = null;
            try { vista = await AsyncStorage.getItem(chave); } catch (e) {}
            if (cancelado) return;
            const anterior = mapa.fases.find((f) => String(f.id) === vista);
            const avancou = anterior && anterior.indiceGlobal < atual.indiceGlobal && ultimoAnimado.current !== atual.id;

            if (avancou && !reduzido) {
                const origem = posicaoMascote(anterior, largura);
                mx.set(origem.x);
                my.set(origem.y);
                const topoArco = Math.min(origem.y, alvo.y) - 90;
                mx.set(withDelay(450, withTiming(alvo.x, { duration: 750, easing: EASE_IN_OUT })));
                my.set(withDelay(450, withSequence(
                    withTiming(topoArco, { duration: 380, easing: EASE_OUT }),
                    withTiming(alvo.y, { duration: 370, easing: Easing.in(Easing.quad) }),
                )));
                pulo.set(withDelay(450, withSequence(withTiming(1, { duration: 375 }), withTiming(0, { duration: 375 }))));
                setTimeout(() => { if (!cancelado) som('pulo'); }, 450);
                setTimeout(() => { if (!cancelado) { setFesta({ x: atual.x, y: atual.y, id: atual.id }); tocar('sucesso'); som('desbloqueio'); } }, 1200);
            } else {
                mx.set(alvo.x);
                my.set(alvo.y);
            }
            ultimoAnimado.current = atual.id;
            try { await AsyncStorage.setItem(chave, String(atual.id)); } catch (e) {}
        })();

        return () => { cancelado = true; };
    }, [atual?.id, atual?.x, atual?.y, focado, chaveCurso, largura, reduzido, mapa, mx, my, pulo]);

    const mascoteEstilo = useAnimatedStyle(() => ({
        transform: [
            { translateX: mx.get() },
            { translateY: my.get() },
            { rotate: `${interpolate(pulo.get(), [0, 1], [0, -12])}deg` },
            { scale: interpolate(pulo.get(), [0, 1], [1, 1.12]) },
        ],
    }));

    return (
        <View style={{ width: largura, height: mapa.altura }}>
            <View style={StyleSheet.absoluteFill} pointerEvents="none"><Faixas mapa={mapa} /></View>

            {mapa.mundos.map((m) => (
                <Parallax key={`ilhas-${m.indice}`} mundo={m} fator={0.14} scrollY={scrollY} topoMapa={topoMapa} alturaTela={alturaTela} largura={largura}>
                    <Ilhas mapa={mapa} mundo={m} />
                </Parallax>
            ))}

            <Estrada mapa={mapa} indiceAtual={indiceAtual >= 0 ? indiceAtual : mapa.fases.length - 1} />

            {mapa.mundos.map((m) => <Placa key={m.indice} mundo={m} t={t} />)}

            {mapa.fases.map((fase) => (
                <MapNode
                    key={fase.id}
                    fase={fase}
                    numero={fase.indiceGlobal + 1}
                    estrelas={estrelasDaFase(fase, dificuldadePorOrdem[fase.level])}
                    rotulo={fase.status === 'active' ? null : fase.title}
                    onPress={() => onOpen(fase)}
                    onLocked={onLocked}
                    scrollY={scrollY}
                    topoMapa={topoMapa}
                    alturaTela={alturaTela}
                    accessibilityLabel={`${fase.title}. ${fase.status === 'done'
                        ? t('trail_phase_done_stars', { n: estrelasDaFase(fase, dificuldadePorOrdem[fase.level]) })
                        : fase.status === 'active' ? t('trail_phase_active') : t('trail_phase_locked')}`}
                />
            ))}

            {atual && atual.status === 'active' ? (
                <BalaoJogar
                    fase={atual}
                    nome={atual.title}
                    acao={iniciouCurso ? t('map_play') : t('trail_start')}
                    largura={largura}
                    onPress={() => onOpen(atual)}
                />
            ) : null}

            {mapa.mundos.map((m) => (
                <Parallax key={`nuvens-${m.indice}`} mundo={m} fator={-0.12} scrollY={scrollY} topoMapa={topoMapa} alturaTela={alturaTela} largura={largura}>
                    <Nuvens mapa={mapa} mundo={m} />
                </Parallax>
            ))}

            {festa ? <Festa key={festa.id} x={festa.x} y={festa.y} /> : null}

            <View style={[styles.fim, { top: mapa.altura - 170 }]} pointerEvents="none">
                <Glass strong radius={radius.l} contentStyle={styles.fimConteudo}>
                    <Icone name="bandeira" tone="blue" size={34} />
                    <AppText variant="headline" center>{t('map_end_title')}</AppText>
                    <AppText variant="footnote" tone="secondary" center>{t('map_end_text')}</AppText>
                </Glass>
            </View>
        </View>
    );
}

function Parallax({ mundo, fator, scrollY, topoMapa, alturaTela, largura, children }) {
    const reduzido = useReducedMotion();
    const centro = (mundo.topo + mundo.base) / 2;
    const estilo = useAnimatedStyle(() => {
        if (reduzido) return {};
        const meioTela = scrollY.get() + alturaTela / 2 - topoMapa;
        return { transform: [{ translateY: (meioTela - centro) * fator }] };
    });
    return (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: mundo.topo, width: largura, height: mundo.base - mundo.topo }, estilo]}>
            {children}
        </Animated.View>
    );
}

function Festa({ x, y }) {
    const pecas = useMemo(() => Array.from({ length: 14 }).map((_, i) => ({
        angulo: (i / 14) * Math.PI * 2,
        distancia: 60 + (i % 3) * 22,
        tom: ['gold', 'blue', 'sky', 'gold'][i % 4],
        tamanho: i % 2 === 0 ? 22 : 15,
    })), []);
    return (
        <View style={[styles.festa, { left: x, top: y }]} pointerEvents="none">
            {pecas.map((p, i) => <PecaFesta key={i} {...p} />)}
        </View>
    );
}

function PecaFesta({ angulo, distancia, tom, tamanho }) {
    const t = useSharedValue(0);
    useEffect(() => { t.set(withTiming(1, { duration: 900, easing: EASE_OUT })); }, [t]);
    const estilo = useAnimatedStyle(() => ({
        opacity: interpolate(t.get(), [0, 0.7, 1], [1, 1, 0]),
        transform: [
            { translateX: Math.cos(angulo) * distancia * t.get() - 10 },
            { translateY: Math.sin(angulo) * distancia * t.get() - 10 },
            { scale: interpolate(t.get(), [0, 0.3, 1], [0.4, 1.2, 0.9]) },
        ],
    }));
    return (
        <Animated.View style={[styles.peca, estilo]}>
            <Icone name="estrela" tone={tom} size={tamanho} />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, gap: 1 },
    placa: { position: 'absolute', left: spacing.xl, right: spacing.xl, alignItems: 'center' },
    placaConteudo: { flexDirection: 'row', alignItems: 'center', gap: spacing.m, paddingVertical: spacing.m, paddingHorizontal: spacing.l, width: 300, maxWidth: '100%' },
    placaBloqueada: { opacity: 0.75 },
    espacado: { letterSpacing: 1 },
    balao: { position: 'absolute', width: BALAO, zIndex: 5 },
    balaoCaixa: {
        backgroundColor: colors.tile, borderRadius: radius.m, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 9, gap: 2,
        borderWidth: 2, borderColor: colors.gold, boxShadow: '0px 6px 16px rgba(11,58,140,0.18)',
    },
    balaoAcao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
    balaoTexto: { fontFamily: fonts[900], fontSize: 15, lineHeight: 20, letterSpacing: 0.8, color: colors.goldInk, textTransform: 'uppercase' },
    balaoSeta: {
        position: 'absolute', top: -7, width: 16, height: 16, backgroundColor: colors.tile,
        borderLeftWidth: 2, borderTopWidth: 2, borderColor: colors.gold, borderTopLeftRadius: 3, transform: [{ rotate: '45deg' }],
    },
    mascote: { position: 'absolute', left: 0, top: 0, zIndex: 6 },
    festa: { position: 'absolute', width: 0, height: 0, zIndex: 7 },
    peca: { position: 'absolute' },
    fim: { position: 'absolute', left: spacing.xxl, right: spacing.xxl, alignItems: 'center' },
    fimConteudo: { alignItems: 'center', gap: spacing.xs, padding: spacing.xl, width: 280, maxWidth: '100%' },
});
