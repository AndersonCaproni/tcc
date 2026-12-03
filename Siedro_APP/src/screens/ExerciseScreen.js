import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { Keyframe, FadeInDown, Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icone from '../components/icons/Icone';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import { api } from '../services/api';
import {
    AppText, Aurora, Button, Confetti, EmptyState, Glass, IconBadge, InlineMessage, Mascot, Pontinhos, ProgressBar, StatTile, TextField, tocar,
} from '../components/ui';
import { mensagemDeErro } from '../utils/erros';
import { estrelasPorRazao } from '../components/map/layoutMapa';
import { showAlert } from '../utils/alert';
import { som } from '../utils/sons';
import { colors, depth, radius, screenPadding, spacing } from '../constants/theme';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

const ENTRA_DA_DIREITA = new Keyframe({
    0: { opacity: 0, transform: [{ perspective: 900 }, { translateX: 56 }, { rotateY: '-16deg' }] },
    100: { opacity: 1, transform: [{ perspective: 900 }, { translateX: 0 }, { rotateY: '0deg' }], easing: EASE_OUT },
}).duration(320);
const ENTRA_DA_ESQUERDA = new Keyframe({
    0: { opacity: 0, transform: [{ perspective: 900 }, { translateX: -56 }, { rotateY: '16deg' }] },
    100: { opacity: 1, transform: [{ perspective: 900 }, { translateX: 0 }, { rotateY: '0deg' }], easing: EASE_OUT },
}).duration(320);

const semPrefixo = (texto) => (texto || '').replace(/^[A-D]\)\s*/, '').trim();

function Alternativa({ letra, texto, marcada, onPress, t }) {
    const [pressionada, setPressionada] = useState(false);
    const face = marcada ? colors.primaryTint : colors.tile;
    const lado = marcada ? colors.primary : colors.tileLip;
    const borda = marcada ? colors.primary : colors.tileBorder;

    return (
        <Pressable
            onPress={onPress}
            onPressIn={() => setPressionada(true)}
            onPressOut={() => setPressionada(false)}
            accessibilityRole="radio"
            accessibilityState={{ checked: marcada }}
            accessibilityLabel={t('option_a11y', { letter: letra, text: texto })}
            style={styles.alternativa}
        >
            <View style={[styles.altLado, { backgroundColor: lado }]} />
            <View style={[
                styles.altFace,
                { backgroundColor: face, borderColor: borda, transform: [{ translateY: pressionada ? depth.tile : 0 }] },
            ]}>
                <View style={[styles.letra, marcada && styles.letraMarcada]}>
                    <AppText variant="headline" weight={900} tone={marcada ? 'inverse' : 'tertiary'}>{letra}</AppText>
                </View>
                <AppText variant="body" weight={700} tone={marcada ? 'accent' : 'primary'} style={styles.flex}>{texto}</AppText>
            </View>
        </Pressable>
    );
}

function BotaoFechar({ onPress, rotulo }) {
    return (
        <Pressable onPress={() => { som('voltar'); onPress(); }} accessibilityRole="button" accessibilityLabel={rotulo} hitSlop={6}>
            <Glass radius={22} strong contentStyle={styles.fechar}>
                <Icone name="fechar" size={22} color={colors.inkSecondary} />
            </Glass>
        </Pressable>
    );
}

export default function ExerciseScreen({ navigation, route }) {
    const { faseId, faseTitle = '' } = route.params || {};
    const { token, refreshUser } = useAuth();
    const { refreshDashboard, dashboard } = useLanguage();
    const { t, formatNumber, formatDate } = useAppLanguage();
    const insets = useSafeAreaInsets();

    const [estado, setEstado] = useState('carregando');
    const [erroCarga, setErroCarga] = useState(null);
    const [perguntas, setPerguntas] = useState([]);
    const [indice, setIndice] = useState(0);
    const [direcao, setDirecao] = useState(1);
    const [respostas, setRespostas] = useState({});
    const [enviando, setEnviando] = useState(false);
    const [erroEnvio, setErroEnvio] = useState(null);
    const [resultado, setResultado] = useState(null);
    const [statusIA, setStatusIA] = useState(null);
    const avisoIAVisto = useRef(false);

    const carregar = useCallback(async ({ pularAvisoIA = false } = {}) => {
        setEstado('carregando');
        setErroCarga(null);
        setRespostas({});
        setIndice(0);
        setResultado(null);
        try {
            if (!pularAvisoIA && !avisoIAVisto.current) {
                const status = await api.getLimiteIA(token).catch(() => null);
                if (status && !status.possuiAjudaIA) {
                    avisoIAVisto.current = true;
                    setStatusIA(status);
                    setEstado('semIA');
                    return;
                }
            }
            const data = await api.getPerguntas(token, faseId);
            setPerguntas(data.perguntas || []);
            setEstado('pronto');
        } catch (error) {
            setErroCarga(mensagemDeErro(error, t, 'exercise_load_error'));
            setEstado('erro');
        }
    }, [token, faseId, t]);

    useEffect(() => { carregar(); }, [carregar]);

    const continuarSemIA = () => carregar({ pularAvisoIA: true });

    const respondida = (p) => typeof respostas[p?.id] === 'string' && respostas[p.id].trim().length > 0;
    const total = perguntas.length;
    const respondidas = perguntas.filter(respondida).length;
    const atual = perguntas[indice];
    const ultima = indice === total - 1;

    const irPara = (novo) => { setDirecao(novo > indice ? 1 : -1); setIndice(novo); };

    const fechar = () => {
        if (estado === 'pronto' && respondidas > 0) {
            showAlert(t('exercise_leave_title'), t('exercise_leave_text'), [
                { text: t('exercise_leave_cancel'), style: 'cancel' },
                { text: t('exercise_leave_confirm'), style: 'destructive', onPress: () => navigation.goBack() },
            ]);
        } else {
            navigation.goBack();
        }
    };

    const enviar = async () => {
        setEnviando(true);
        setErroEnvio(null);
        try {
            const r = await api.responderFase(token, faseId, perguntas.map((p) => ({ perguntaId: p.id, respostaDada: respostas[p.id] || '' })));
            tocar(r.aprovado ? 'sucesso' : 'erro');
            const roadmap = dashboard?.roadmap || [];
            const faltavam = roadmap.filter((f) => f.status !== 'done');
            const trilhaConcluida = !!r.aprovado && faltavam.length === 1 && String(faltavam[0].id) === String(faseId);
            setResultado({ ...r, trilhaConcluida });
            setEstado('resultado');
            refreshDashboard();
            refreshUser();
        } catch (error) {
            setErroEnvio(mensagemDeErro(error, t, 'exercise_submit_error'));
        } finally {
            setEnviando(false);
        }
    };

    if (estado === 'carregando') {
        return (
            <View style={[styles.tela, styles.centro]}>
                <Aurora />
                <View style={[styles.fecharSolto, { top: insets.top + spacing.s }]}>
                    <BotaoFechar onPress={() => navigation.goBack()} rotulo={t('close')} />
                </View>
                <Mascot size={148} mood="idle" pose="pensando" />
                <AppText variant="title3" center style={styles.carregandoTexto}>{t('exercise_loading')}</AppText>
                <AppText variant="subhead" tone="secondary" center>{faseTitle}</AppText>
                <Pontinhos style={styles.pontosCarregando} />
            </View>
        );
    }

    if (estado === 'semIA' && statusIA) {
        const cotaAcabou = statusIA.limiteAtingido;
        const horaVolta = statusIA.renovaEm ? formatDate(statusIA.renovaEm, { hour: '2-digit', minute: '2-digit' }) : '';
        return (
            <View style={[styles.tela, styles.centro, { paddingHorizontal: screenPadding }]}>
                <Aurora />
                <View style={[styles.fecharSolto, { top: insets.top + spacing.s }]}>
                    <BotaoFechar onPress={() => navigation.goBack()} rotulo={t('close')} />
                </View>
                <Animated.View entering={FadeInDown.duration(320)} style={[styles.coluna, styles.semIA]}>
                    <Mascot size={128} mood="idle" pose="pensando" />
                    <AppText variant="title2" center accessibilityRole="header">
                        {t(cotaAcabou ? 'exercise_no_ai_title' : 'exercise_no_ai_unavailable_title')}
                    </AppText>
                    <AppText variant="body" tone="secondary" center>
                        {t(cotaAcabou ? 'exercise_no_ai_text' : 'exercise_no_ai_unavailable_text')}
                    </AppText>
                    {cotaAcabou && horaVolta ? (
                        <InlineMessage tone="info" text={t('exercise_no_ai_back', { time: horaVolta })} style={styles.semIAAviso} />
                    ) : null}
                    <View style={styles.semIABotoes}>
                        <Button title={t('exercise_no_ai_continue')} onPress={continuarSemIA} />
                        <Button plain title={t('exercise_no_ai_later')} sound="voltar" onPress={() => navigation.goBack()} />
                    </View>
                </Animated.View>
            </View>
        );
    }

    if (estado === 'erro' || (estado === 'pronto' && total === 0)) {
        return (
            <View style={[styles.tela, styles.centro, { paddingHorizontal: screenPadding }]}>
                <Aurora />
                <EmptyState
                    title={estado === 'erro' ? erroCarga : t('exercise_empty')}
                    actionTitle={estado === 'erro' ? t('retry') : null}
                    onAction={() => carregar()}
                />
                <Button plain title={t('back')} sound="voltar" fullWidth={false} onPress={() => navigation.goBack()} style={styles.voltar} />
            </View>
        );
    }

    if (estado === 'resultado' && resultado) {
        return (
            <Resultado resultado={resultado} t={t} formatNumber={formatNumber} insets={insets}
                onContinuar={() => navigation.goBack()} onTentarDeNovo={() => carregar()} />
        );
    }

    const alternativas = atual?.alternativas || [];
    const resposta = respostas[atual?.id];
    const responder = (valor) => setRespostas((r) => ({ ...r, [atual.id]: valor }));

    return (
        <View style={styles.tela}>
            <Aurora />
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.topo, { paddingTop: insets.top + spacing.s }]}>
                    <BotaoFechar onPress={fechar} rotulo={t('close')} />
                    <ProgressBar value={(indice + 1) / total} height={16} style={styles.flex} accessibilityLabel={t('exercise_counter', { n: indice + 1, total })} />
                    <AppText variant="headline" weight={900} tone="accent" numeric style={styles.contador}>{`${indice + 1}/${total}`}</AppText>
                </View>

                <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    <Animated.View key={atual?.id} entering={direcao > 0 ? ENTRA_DA_DIREITA : ENTRA_DA_ESQUERDA} style={styles.coluna}>
                        <View style={styles.etiqueta}>
                            <Icone name="livro" tone="blue" size={18} />
                            <AppText variant="footnote" weight={800} tone="accent" numberOfLines={1}>
                                {faseTitle}{atual?.pontuacao ? ` · ${formatNumber(atual.pontuacao)} XP` : ''}
                            </AppText>
                        </View>

                        <View style={styles.falaLinha}>
                            <Mascot size={64} style={styles.falaMascote} />
                            <View style={styles.flex}>
                                <Glass strong radius={radius.l} padded>
                                    <AppText variant="title2" accessibilityRole="header">{atual?.descricao}</AppText>
                                </Glass>
                                <View style={styles.falaSeta} />
                            </View>
                        </View>

                        {atual?.tipo === 2 ? (
                            <Glass strong padded>
                                <TextField
                                    label={t('exercise_answer_label')}
                                    placeholder={t('exercise_answer_placeholder')}
                                    value={resposta || ''}
                                    onChangeText={responder}
                                    multiline
                                    autoCapitalize="sentences"
                                    autoCorrect={false}
                                />
                            </Glass>
                        ) : (
                            <View style={styles.opcoes} accessibilityRole="radiogroup">
                                {alternativas.map((alt, i) => (
                                    <Alternativa
                                        key={`${atual.id}-${i}`}
                                        letra={String.fromCharCode(65 + i)}
                                        texto={semPrefixo(alt)}
                                        marcada={resposta === alt}
                                        onPress={() => { tocar('selecao'); som('selecao'); responder(alt); }}
                                        t={t}
                                    />
                                ))}
                            </View>
                        )}
                    </Animated.View>
                </ScrollView>

                <Glass radius={0} strong intensity={60} contentStyle={[styles.rodape, { paddingBottom: Math.max(insets.bottom, spacing.l) }]}>
                    <View style={styles.coluna}>
                        <InlineMessage text={erroEnvio} style={styles.erroEnvio} />
                        {ultima && respondidas < total ? (
                            <AppText variant="footnote" tone="secondary" center style={styles.lembrete}>
                                {t('exercise_answer_all', { answered: respondidas, total })}
                            </AppText>
                        ) : null}
                        <View style={styles.botoes}>
                            {indice > 0 ? (
                                <Button title={t('exercise_previous')} variant="secondary" fullWidth={false} icon="seta-esquerda"
                                    onPress={() => irPara(indice - 1)} accessibilityLabel={t('exercise_previous')} style={styles.anterior} />
                            ) : null}
                            <View style={styles.flex}>
                                {ultima ? (
                                    <Button title={t('exercise_finish')} variant="success" icon="check" onPress={enviar}
                                        loading={enviando} disabled={respondidas < total} />
                                ) : (
                                    <Button title={t('exercise_next')} icon="seta-direita" iconPosition="trailing"
                                        onPress={() => irPara(indice + 1)} disabled={!respondida(atual)} />
                                )}
                            </View>
                        </View>
                    </View>
                </Glass>
            </KeyboardAvoidingView>
        </View>
    );
}

const ESTRELA_ATRASO = 350;
const ESTRELA_PASSO = 260;

function estrelasDoResultado(resultado, pct) {
    if (!resultado.aprovado) return 0;
    const razao = resultado.pontuacaoMaxima > 0 ? (resultado.pontuacaoTotal || 0) / resultado.pontuacaoMaxima : pct / 100;
    return estrelasPorRazao(razao);
}

function EstrelasResultado({ quantidade, t }) {
    const entradas = React.useMemo(() => [0, 1, 2].map((i) => new Keyframe({
        0: { opacity: 0, transform: [{ scale: 0.4 }, { rotate: '-35deg' }] },
        60: { opacity: 1, transform: [{ scale: 1.22 }, { rotate: '8deg' }], easing: EASE_OUT },
        100: { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }], easing: EASE_OUT },
    }).duration(460).delay(ESTRELA_ATRASO + i * ESTRELA_PASSO)), []);

    return (
        <View style={styles.estrelas} accessible accessibilityLabel={t('map_stars_a11y', { n: quantidade, total: 3 })}>
            {[0, 1, 2].map((i) => {
                const ganhou = i < quantidade;
                const tamanho = i === 1 ? 62 : 46;
                return (
                    <View key={i} style={[styles.estrela, { width: tamanho, height: tamanho + 4 }, i === 1 && styles.estrelaMeio]}>
                        <Icone name="estrela" tone="locked" size={tamanho} style={styles.estrelaFundo} />
                        {ganhou ? (
                            <Animated.View entering={entradas[i]} style={StyleSheet.absoluteFill}>
                                <Icone name="estrela" tone="gold" size={tamanho} style={styles.estrelaFace} />
                            </Animated.View>
                        ) : null}
                    </View>
                );
            })}
        </View>
    );
}

function Resultado({ resultado, t, formatNumber, insets, onContinuar, onTentarDeNovo }) {
    const respondidas = resultado.quantidadeAcertos + resultado.quantidadeErros;
    const pct = respondidas > 0 ? Math.round((resultado.quantidadeAcertos / respondidas) * 100) : 0;
    const aprovado = resultado.aprovado;
    const feedback = resultado.feedback;
    const xpFinal = Math.floor(resultado.xpGanho ?? resultado.pontuacaoTotal ?? 0);
    const semXpNovo = resultado.xpGanho === 0 && (resultado.pontuacaoTotal || 0) > 0;
    const estrelas = estrelasDoResultado(resultado, pct);
    const [xp, setXp] = useState(0);

    useEffect(() => {
        if (!aprovado) { som('erro'); return undefined; }
        som('acerto');
        const timers = [];
        for (let i = 0; i < estrelas; i += 1) {
            timers.push(setTimeout(() => som(`estrela${i + 1}`), ESTRELA_ATRASO + i * ESTRELA_PASSO + 180));
        }
        const fim = ESTRELA_ATRASO + Math.max(estrelas, 1) * ESTRELA_PASSO + 450;
        if (resultado.trilhaConcluida) timers.push(setTimeout(() => som('trilha'), fim));
        else if (resultado.subiuDeNivel) timers.push(setTimeout(() => som('nivel'), fim));
        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!xpFinal) return undefined;
        const passos = 20;
        let passo = 0;
        const timer = setInterval(() => {
            passo += 1;
            setXp(Math.round((xpFinal * passo) / passos));
            if (passo >= passos) clearInterval(timer);
        }, 40);
        return () => clearInterval(timer);
    }, [xpFinal]);

    return (
        <View style={styles.tela}>
            <Aurora />
            <ScrollView contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + spacing.xl }]} showsVerticalScrollIndicator={false}>
                <View style={styles.coluna}>
                    <View style={styles.status}>
                        <Mascot size={136} mood="jump" pose={resultado.subiuDeNivel ? 'trofeu' : aprovado ? 'comemorando' : 'animando'} />
                        <EstrelasResultado quantidade={estrelas} t={t} />
                        <AppText variant="display" center accessibilityRole="header">
                            {aprovado ? t('result_passed_title') : t('result_failed_title')}
                        </AppText>
                        <AppText variant="callout" tone="secondary" center>
                            {aprovado
                                ? t('result_passed_text', { correct: resultado.quantidadeAcertos, total: respondidas })
                                : t('result_failed_text', { correct: resultado.quantidadeAcertos, total: respondidas })}
                        </AppText>
                        {xpFinal > 0 ? (
                            <View style={styles.xpGanho} accessible accessibilityLabel={`+${xpFinal} XP`}>
                                <Icone name="xp" tone="gold" size={26} />
                                <AppText variant="title2" weight={900} tone="gold" numeric>{`+${formatNumber(xp)} XP`}</AppText>
                            </View>
                        ) : null}
                        {semXpNovo ? (
                            <AppText variant="footnote" tone="secondary" center style={styles.semXp}>{t('result_no_new_xp')}</AppText>
                        ) : null}
                    </View>

                    {resultado.trilhaConcluida ? (
                        <Animated.View entering={FadeInDown.delay(300).duration(300)}>
                            <InlineMessage tone="gold" icon="trofeu" text={t('home_course_done_title')} style={styles.secao} />
                        </Animated.View>
                    ) : resultado.subiuDeNivel ? (
                        <Animated.View entering={FadeInDown.delay(300).duration(300)}>
                            <InlineMessage tone="gold" icon="trofeu" text={t('result_level_up')} style={styles.secao} />
                        </Animated.View>
                    ) : null}

                    <View style={[styles.numeros, styles.secao]}>
                        <Animated.View entering={FadeInDown.delay(150).duration(280)} style={styles.flex}>
                            <StatTile icon="acerto" tone="green" value={`${resultado.quantidadeAcertos}/${respondidas}`} label={t('result_stat_correct')} />
                        </Animated.View>
                        <Animated.View entering={FadeInDown.delay(220).duration(280)} style={styles.flex}>
                            <StatTile icon="alvo" tone="blue" value={`${pct}%`} label={t('result_stat_score')} />
                        </Animated.View>
                    </View>

                    {feedback ? (
                        <Glass strong padded style={styles.secao} contentStyle={styles.feedback}>
                            <View style={styles.feedbackTitulo}>
                                <IconBadge name="pata" tone="blue" />
                                <AppText variant="title3">{t('result_feedback_title')}</AppText>
                            </View>
                            {feedback.feedbackGeral ? <AppText variant="body">{feedback.feedbackGeral}</AppText> : null}
                            <Topico icone="medalha" tom="green" titulo={t('result_strengths')} texto={feedback.pontosFortesTexto} />
                            <Topico icone="degraus" tom="gold" titulo={t('result_improve')} texto={feedback.pontosAMelhorar} />
                            <Topico icone="lampada" tom="sky" titulo={t('result_tip')} texto={feedback.dicaEstudo} />
                        </Glass>
                    ) : resultado.limiteIaAtingido ? (
                        <InlineMessage tone="info" text={t('result_ai_limit')} style={styles.secao} />
                    ) : null}

                    <AppText variant="title3" style={styles.tituloRevisao}>{t('result_review_title')}</AppText>
                    <Glass strong style={styles.secao}>
                        {(resultado.respostas || []).map((r, i) => (
                            <View key={r.perguntaId ?? i} style={[styles.revisao, i > 0 && styles.revisaoSeparada]}>
                                <View style={styles.revisaoTopo}>
                                    <IconBadge name={r.acertou ? 'check' : 'fechar'} tone={r.acertou ? 'green' : 'red'} size={30} />
                                    <AppText variant="callout" weight={800} style={styles.flex}>{r.textoPergunta}</AppText>
                                </View>
                                <AppText variant="subhead" weight={700} tone={r.acertou ? 'success' : 'danger'} style={styles.recuo}>
                                    {`${t('result_your_answer')}: ${semPrefixo(r.respostaDada) || t('result_blank')}`}
                                </AppText>
                                {!r.acertou && r.respostaCorreta ? (
                                    <AppText variant="subhead" weight={700} tone="secondary" style={styles.recuo}>
                                        {`${t('result_correct_answer')}: ${semPrefixo(r.respostaCorreta)}`}
                                    </AppText>
                                ) : null}
                                {r.comentario ? <AppText variant="footnote" weight={600} tone="tertiary" style={styles.recuo}>{r.comentario}</AppText> : null}
                            </View>
                        ))}
                    </Glass>
                </View>
            </ScrollView>

            <Glass radius={0} strong intensity={60} contentStyle={[styles.rodape, { paddingBottom: Math.max(insets.bottom, spacing.l) }]}>
                <View style={[styles.coluna, styles.botoesResultado]}>
                    {aprovado ? (
                        <Button title={t('result_continue')} variant="success" icon="seta-direita" iconPosition="trailing" onPress={onContinuar} />
                    ) : (
                        <>
                            <Button title={t('result_try_again')} icon="recarregar" onPress={onTentarDeNovo} />
                            <Button plain title={t('result_back_trail')} onPress={onContinuar} />
                        </>
                    )}
                </View>
            </Glass>

            {aprovado ? <Confetti /> : null}
        </View>
    );
}

function Topico({ icone, tom, titulo, texto }) {
    if (!texto) return null;
    return (
        <View style={styles.topico}>
            <IconBadge name={icone} tone={tom} size={30} />
            <View style={styles.flex}>
                <AppText variant="callout" weight={800}>{titulo}</AppText>
                <AppText variant="subhead" tone="secondary">{texto}</AppText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    tela: { flex: 1 },
    centro: { justifyContent: 'center', alignItems: 'center' },
    flex: { flex: 1 },
    carregandoTexto: { marginTop: spacing.l },
    pontosCarregando: { marginTop: spacing.xl },
    voltar: { alignSelf: 'center' },
    semIA: { alignItems: 'center', gap: spacing.m },
    semIAAviso: { alignSelf: 'stretch', marginTop: spacing.s },
    semIABotoes: { alignSelf: 'stretch', gap: spacing.xs, marginTop: spacing.l },
    topo: { flexDirection: 'row', alignItems: 'center', gap: spacing.m, paddingHorizontal: screenPadding, paddingBottom: spacing.s },
    fechar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    fecharSolto: { position: 'absolute', left: screenPadding },
    contador: { minWidth: 42, textAlign: 'right' },
    conteudo: { paddingHorizontal: screenPadding, paddingTop: spacing.l, paddingBottom: spacing.xxxl },
    coluna: { width: '100%', maxWidth: 600, alignSelf: 'center' },
    etiqueta: {
        flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: colors.primaryTint,
        borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, marginBottom: spacing.l, maxWidth: '100%',
    },
    falaLinha: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.s, marginBottom: spacing.xxl },
    falaMascote: { marginBottom: -4 },
    falaSeta: {
        position: 'absolute', left: -6, bottom: 18, width: 16, height: 16, backgroundColor: colors.glassStrong,
        transform: [{ rotate: '45deg' }], borderLeftWidth: 1, borderBottomWidth: 1, borderColor: colors.glassBorder,
    },
    opcoes: { gap: spacing.l },
    alternativa: { minHeight: 64 + depth.tile },
    altLado: { position: 'absolute', left: 0, right: 0, top: depth.tile, bottom: 0, borderRadius: radius.m },
    altFace: {
        minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.m, paddingHorizontal: spacing.l, paddingVertical: spacing.m,
        borderRadius: radius.m, borderWidth: 2, marginBottom: depth.tile,
    },
    letra: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryTint },
    letraMarcada: { backgroundColor: colors.primary },
    rodape: { paddingHorizontal: screenPadding, paddingTop: spacing.l },
    erroEnvio: { marginBottom: spacing.m },
    lembrete: { marginBottom: spacing.m },
    botoes: { flexDirection: 'row', gap: spacing.m, alignItems: 'flex-start' },
    anterior: { minWidth: 0 },

    status: { alignItems: 'center', gap: spacing.s, marginBottom: spacing.xxl },
    estrelas: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.s, marginTop: spacing.xs, marginBottom: spacing.s },
    estrela: { alignItems: 'center' },
    estrelaMeio: { marginBottom: 14 },
    estrelaFundo: { position: 'absolute', top: 0 },
    estrelaFace: { position: 'absolute', top: 0 },
    xpGanho: {
        flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.m, backgroundColor: colors.goldTint,
        borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 4, borderBottomColor: colors.gold,
    },
    semXp: { marginTop: spacing.s, maxWidth: 300 },
    secao: { marginBottom: spacing.section },
    numeros: { flexDirection: 'row', gap: spacing.m },
    feedback: { gap: spacing.l },
    feedbackTitulo: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
    topico: { flexDirection: 'row', gap: spacing.m, alignItems: 'flex-start' },
    tituloRevisao: { marginBottom: spacing.m, marginLeft: spacing.xs },
    revisao: { padding: spacing.l, gap: 6 },
    revisaoSeparada: { borderTopWidth: 1, borderTopColor: colors.separator },
    revisaoTopo: { flexDirection: 'row', gap: spacing.m, alignItems: 'center' },
    recuo: { marginLeft: 42 },
    botoesResultado: { gap: spacing.xs },
});
