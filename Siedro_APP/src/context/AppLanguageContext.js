import React, { createContext, useState, useContext, useCallback, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import translations, { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { setApiLanguage } from '../services/api';
import { TelaAbertura } from '../components/ui/Carregando';

const AppLanguageContext = createContext({});
const APP_LANG_KEY = '@siedro_app_lang';

const LOCALES = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', de: 'de-DE' };

function idiomaDoAparelho() {
    try {
        const locale = Intl.DateTimeFormat().resolvedOptions().locale || '';
        const codigo = locale.slice(0, 2).toLowerCase();
        return SUPPORTED_LANGUAGES.includes(codigo) ? codigo : 'pt';
    } catch (e) {
        return 'pt';
    }
}

export const AppLanguageProvider = ({ children }) => {
    const [appLang, setAppLangState] = useState(null);

    useEffect(() => {
        (async () => {
            let codigo = null;
            try {
                codigo = await AsyncStorage.getItem(APP_LANG_KEY);
            } catch (e) {
            }
            const escolhido = SUPPORTED_LANGUAGES.includes(codigo) ? codigo : idiomaDoAparelho();
            setApiLanguage(escolhido);
            setAppLangState(escolhido);
        })();
    }, []);

    const setAppLang = useCallback(async (codigo) => {
        if (!SUPPORTED_LANGUAGES.includes(codigo)) return;
        setApiLanguage(codigo);
        setAppLangState(codigo);
        try {
            await AsyncStorage.setItem(APP_LANG_KEY, codigo);
        } catch (e) {
        }
    }, []);

    const t = useCallback((key, params) => {
        const entry = translations[key];
        let texto = entry ? (entry[appLang] ?? entry.pt) : key;
        if (params) {
            Object.keys(params).forEach((nome) => {
                texto = texto.split(`{${nome}}`).join(String(params[nome]));
            });
        }
        return texto;
    }, [appLang]);

    const locale = LOCALES[appLang] || LOCALES.pt;

    const formatNumber = useCallback((valor, opcoes) => {
        try {
            return new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...opcoes }).format(valor || 0);
        } catch (e) {
            return String(Math.round(valor || 0));
        }
    }, [locale]);

    const formatDate = useCallback((data, opcoes) => {
        if (!data) return '';
        const d = parseDataApi(data);
        try {
            return d.toLocaleString(locale, opcoes || { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        } catch (e) {
            return d.toISOString().slice(0, 16).replace('T', ' ');
        }
    }, [locale]);

    const formatRelative = useCallback((data) => {
        if (!data) return '';
        const diffMin = Math.max(0, Math.floor((Date.now() - parseDataApi(data).getTime()) / 60000));
        if (diffMin < 1) return t('relative_now');
        if (diffMin < 60) return t('relative_minutes', { n: diffMin });
        const horas = Math.floor(diffMin / 60);
        if (horas < 24) return t('relative_hours', { n: horas });
        return t('relative_days', { n: Math.floor(horas / 24) });
    }, [t]);

    const value = useMemo(() => ({
        appLang, setAppLang, t, locale, formatNumber, formatDate, formatRelative,
    }), [appLang, setAppLang, t, locale, formatNumber, formatDate, formatRelative]);

    if (!appLang) return <TelaAbertura />;

    return (
        <AppLanguageContext.Provider value={value}>
            {children}
        </AppLanguageContext.Provider>
    );
};

function parseDataApi(data) {
    const texto = String(data);
    return new Date(/Z$|[+-]\d{2}:\d{2}$/.test(texto) ? texto : `${texto}Z`);
}

export const useAppLanguage = () => useContext(AppLanguageContext);
