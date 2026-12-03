import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext({});

const TOKEN_KEY = '@siedro_token';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionExpired, setSessionExpired] = useState(false);
    const tokenRef = useRef(null);

    const isAuthenticated = !!user;

    const limparSessao = useCallback(async () => {
        tokenRef.current = null;
        try {
            await AsyncStorage.removeItem(TOKEN_KEY);
        } catch (e) {
        }
        setToken(null);
        setUser(null);
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            if (!tokenRef.current) return;
            setSessionExpired(true);
            limparSessao();
        });
        return () => setUnauthorizedHandler(null);
    }, [limparSessao]);

    useEffect(() => {
        (async () => {
            try {
                const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
                if (storedToken) {
                    tokenRef.current = storedToken;
                    const userData = await api.getMe(storedToken);
                    setToken(storedToken);
                    setUser(userData);
                }
            } catch (error) {
                await limparSessao();
            } finally {
                setLoading(false);
            }
        })();
    }, [limparSessao]);

    const iniciarSessao = async (novoToken) => {
        await AsyncStorage.setItem(TOKEN_KEY, novoToken);
        tokenRef.current = novoToken;
        const userData = await api.getMe(novoToken);
        setSessionExpired(false);
        setToken(novoToken);
        setUser(userData);
    };

    const signIn = async (email, password) => {
        const response = await api.login(email.trim(), password);
        await iniciarSessao(response.token);
    };

    const signUp = (nome, email, password) => api.register(nome.trim(), email.trim(), password);

    const confirmEmail = async (email, codigo, imageUri = null) => {
        const response = await api.confirmEmail(email.trim(), codigo);
        let fotoEnviada = true;
        if (imageUri) {
            try {
                await api.uploadImage(response.token, imageUri);
            } catch (e) {
                fotoEnviada = false;
            }
        }
        await iniciarSessao(response.token);
        return { fotoEnviada };
    };

    const resendConfirmation = (email) => api.resendConfirmation(email.trim());

    const signOut = async () => {
        const tokenAtual = tokenRef.current;
        tokenRef.current = null;
        try {
            if (tokenAtual) await api.logout(tokenAtual);
        } catch (e) {
        } finally {
            await limparSessao();
        }
    };

    const refreshUser = useCallback(async () => {
        if (!tokenRef.current) return;
        try {
            setUser(await api.getMe(tokenRef.current));
        } catch (e) {
        }
    }, []);

    const updateProfileImage = async (imageUri) => {
        const result = await api.uploadImage(token, imageUri);
        setUser((prev) => ({ ...prev, imagemPerfilUrl: result.imagemPerfilUrl }));
        return result.imagemPerfilUrl;
    };

    const updateProfile = async (profileData) => {
        const response = await api.updateProfile(token, profileData);
        setUser(response);
        return response;
    };

    return (
        <AuthContext.Provider value={{
            isAuthenticated, user, token, loading, sessionExpired,
            signIn, signUp, confirmEmail, resendConfirmation, signOut, refreshUser, updateProfileImage, updateProfile,
            dismissSessionExpired: () => setSessionExpired(false),
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
