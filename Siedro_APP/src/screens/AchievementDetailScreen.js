import React from 'react';
import { View, StyleSheet } from 'react-native';
import Icone from '../components/icons/Icone';
import { useAppLanguage } from '../context/AppLanguageContext';
import ScreenContainer from '../components/ScreenContainer';
import { AppText, Glass, IconBadge, ListRow, ListSection } from '../components/ui';
import { colors, spacing } from '../constants/theme';

const semPrefixo = (s) => (s || '').replace(/^[A-D]\)\s*/, '').trim();
const normalizar = (s) => (s || '').trim().toLowerCase();

export default function AchievementDetailScreen({ route }) {
    const { t, formatDate, formatNumber } = useAppLanguage();
    const item = route.params?.conquista || {};

    const acertou = item.acertou ?? (normalizar(item.resposta) === normalizar(item.respostaSugerida));

    let alternativas = [];
    try {
        const lista = typeof item.alternativas === 'string' ? JSON.parse(item.alternativas) : item.alternativas;
        if (Array.isArray(lista)) alternativas = lista;
    } catch (e) {
        alternativas = [];
    }
    const aberta = alternativas.length === 0;

    return (
        <ScreenContainer>
            <Glass strong padded style={styles.secao} contentStyle={styles.status}>
                <IconBadge name={acertou ? 'check' : 'fechar'} tone={acertou ? 'green' : 'red'} size={48} />
                <View style={styles.flex}>
                    <AppText variant="title3">{acertou ? t('answer_correct') : t('answer_wrong')}</AppText>
                    <AppText variant="subhead" tone="secondary">
                        {[item.nomeFase, item.nomeNivel].filter(Boolean).join(' · ')}
                    </AppText>
                    <AppText variant="footnote" tone="secondary">{formatDate(item.dataConquista)}</AppText>
                </View>
                {item.pontuacao > 0 ? (
                    <View style={styles.xp}><AppText variant="footnote" weight={900} tone="gold" numeric>{`+${formatNumber(item.pontuacao)} XP`}</AppText></View>
                ) : null}
            </Glass>

            <AppText variant="headline" style={styles.rotulo}>{t('answer_question')}</AppText>
            <Glass strong padded style={styles.secao}>
                <AppText variant="title3">{item.pergunta}</AppText>
            </Glass>

            {aberta ? (
                <ListSection>
                    <ListRow
                        title={semPrefixo(item.resposta) || t('result_blank')}
                        subtitle={t('result_your_answer')}
                        titleLines={4}
                        leading={<Icone name={acertou ? 'acerto' : 'erro'} tone={acertou ? 'green' : 'red'} size={24} />}
                    />
                    {!acertou ? (
                        <ListRow
                            title={semPrefixo(item.respostaSugerida)}
                            subtitle={t('answer_expected')}
                            titleLines={4}
                            leading={<Icone name="acerto" tone="green" size={24} />}
                        />
                    ) : null}
                </ListSection>
            ) : (
                <ListSection title={t('answer_options')}>
                    {alternativas.map((alt, i) => {
                        const correta = normalizar(alt) === normalizar(item.respostaSugerida);
                        const escolhida = normalizar(alt) === normalizar(item.resposta);
                        const marca = correta
                            ? <Icone name="acerto" tone="green" size={24} />
                            : escolhida
                                ? <Icone name="erro" tone="red" size={24} />
                                : <View style={styles.vazio} />;
                        const etiqueta = correta ? t('answer_correct_tag') : escolhida ? t('answer_your_pick_tag') : null;
                        return (
                            <ListRow
                                key={i}
                                leading={marca}
                                title={`${String.fromCharCode(65 + i)}. ${semPrefixo(alt)}`}
                                value={etiqueta}
                                titleLines={3}
                            />
                        );
                    })}
                </ListSection>
            )}
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    status: { flexDirection: 'row', alignItems: 'center', gap: spacing.l },
    flex: { flex: 1, gap: 2 },
    rotulo: { marginLeft: spacing.xs, marginBottom: spacing.m },
    secao: { marginBottom: spacing.section },
    xp: { backgroundColor: colors.goldTint, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
    vazio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.tileBorder },
});
