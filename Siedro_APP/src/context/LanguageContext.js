import React, { createContext, useState, useContext, useEffect, useCallback, useMemo, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useAppLanguage } from './AppLanguageContext';

const LanguageContext = createContext({});
const LANG_KEY = '@siedro_lang';

function mapearIdiomas(idiomas) {
    const mapa = {};
    (idiomas || []).forEach((idioma) => {
        mapa[idioma.codigoIso] = {
            idiomaId: idioma.id,
            codigo: idioma.codigoIso,
            nome: idioma.nome,
            nomeNativo: idioma.nomeNativo || idioma.nome,
            bandeira: idioma.urlBandeira
                ? idioma.urlBandeira.replace('flagcdn.com/', 'flagcdn.com/w80/').replace('.svg', '.png')
                : null,
            cor: idioma.corHex,
        };
    });
    return mapa;
}

export const LanguageProvider = ({ children }) => {
    const { token, isAuthenticated } = useAuth();
    const { appLang } = useAppLanguage();

    const [languages, setLanguages] = useState({});
    const [niveis, setNiveis] = useState([]);
    const [currentLangId, setCurrentLangId] = useState(null);
    const [catalogError, setCatalogError] = useState(false);

    const [dashboard, setDashboard] = useState(null);
    const [dashboardLoading, setDashboardLoading] = useState(false);
    const [dashboardError, setDashboardError] = useState(false);
    const pedidoAtual = useRef(0);

    const loadCatalog = useCallback(async () => {
        try {
            setCatalogError(false);
            const [idiomas, listaNiveis, salvo] = await Promise.all([
                api.getIdiomas(),
                api.getNiveis(),
                AsyncStorage.getItem(LANG_KEY).catch(() => null),
            ]);
            const mapa = mapearIdiomas(idiomas);
            setLanguages(mapa);
            setNiveis(listaNiveis || []);
            setCurrentLangId((atual) => {
                if (atual && mapa[atual]) return atual;
                if (salvo && mapa[salvo]) return salvo;
                return Object.keys(mapa)[0] || null;
            });
        } catch (e) {
            setCatalogError(true);
        }
    }, []);

    useEffect(() => {
        loadCatalog();
    }, [loadCatalog, appLang]);

    const loadDashboard = useCallback(async () => {
        if (!token || !currentLangId) return;
        const pedido = ++pedidoAtual.current;
        setDashboardLoading(true);
        setDashboardError(false);
        try {
            const data = await api.getDashboard(token, currentLangId);
            if (pedido === pedidoAtual.current) setDashboard(data);
        } catch (e) {
            if (pedido === pedidoAtual.current) setDashboardError(true);
        } finally {
            if (pedido === pedidoAtual.current) setDashboardLoading(false);
        }
    }, [token, currentLangId]);

    useEffect(() => {
        if (isAuthenticated) loadDashboard();
        else setDashboard(null);
    }, [isAuthenticated, loadDashboard, appLang]);

    const switchLanguage = useCallback(async (codigo) => {
        if (!languages[codigo] || codigo === currentLangId) return;
        setDashboard(null);
        setCurrentLangId(codigo);
        try {
            await AsyncStorage.setItem(LANG_KEY, codigo);
        } catch (e) {
        }
    }, [languages, currentLangId]);

    const languageList = useMemo(() => Object.values(languages), [languages]);
    const currentLanguage = languages[currentLangId] || null;
    const currentLevel = useMemo(() => {
        if (!dashboard) return null;
        return niveis.find((n) => n.id === dashboard.nivelId)
            || niveis.find((n) => n.ordem === dashboard.nivelAtual)
            || null;
    }, [dashboard, niveis]);

    const value = useMemo(() => ({
        languages, languageList, currentLangId, currentLanguage, switchLanguage,
        niveis, currentLevel, catalogError, reloadCatalog: loadCatalog,
        dashboard, dashboardLoading, dashboardError, refreshDashboard: loadDashboard,
    }), [languages, languageList, currentLangId, currentLanguage, switchLanguage, niveis, currentLevel,
        catalogError, loadCatalog, dashboard, dashboardLoading, dashboardError, loadDashboard]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
