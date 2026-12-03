import React from 'react';
import { useAppLanguage } from '../context/AppLanguageContext';
import { useLanguage } from '../context/LanguageContext';
import ScreenContainer from '../components/ScreenContainer';
import { ListRow, ListSection } from '../components/ui';
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from '../i18n/translations';

export default function AppLanguageScreen() {
    const { appLang, setAppLang, t } = useAppLanguage();
    const { languages } = useLanguage();

    return (
        <ScreenContainer>
            <ListSection footer={t('app_language_footer')}>
                {SUPPORTED_LANGUAGES.map((codigo) => {
                    const nativo = LANGUAGE_NAMES[codigo];
                    const traduzido = languages[codigo]?.nome;
                    const selecionado = codigo === appLang;
                    return (
                        <ListRow
                            key={codigo}
                            title={nativo}
                            subtitle={traduzido && traduzido !== nativo ? traduzido : null}
                            accessory={selecionado ? 'check' : null}
                            accessibilityState={{ selected: selecionado }}
                            onPress={() => setAppLang(codigo)}
                        />
                    );
                })}
            </ListSection>
        </ScreenContainer>
    );
}
