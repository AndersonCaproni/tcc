import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAppLanguage } from '../context/AppLanguageContext';
import { Sheet, ListSection, ListRow, Flag } from './ui';

export default function CourseSheet({ visible, onClose }) {
    const { languageList, currentLangId, switchLanguage } = useLanguage();
    const { user } = useAuth();
    const { t } = useAppLanguage();

    const nivelDe = (codigo) => user?.niveisIdiomas?.find((n) => n.idiomaCodigoIso === codigo)?.nivelNome;

    return (
        <Sheet visible={visible} onClose={onClose} title={t('course_sheet_title')}>
            <ListSection style={{ marginBottom: 0 }}>
                {languageList.map((idioma) => {
                    const nivel = nivelDe(idioma.codigo);
                    const selecionado = idioma.codigo === currentLangId;
                    return (
                        <ListRow
                            key={idioma.codigo}
                            leading={<Flag uri={idioma.bandeira} size={20} />}
                            title={idioma.nome}
                            subtitle={nivel ? t('level_name', { name: nivel }) : null}
                            accessory={selecionado ? 'check' : null}
                            accessibilityState={{ selected: selecionado }}
                            onPress={() => { switchLanguage(idioma.codigo); onClose(); }}
                        />
                    );
                })}
            </ListSection>
        </Sheet>
    );
}
