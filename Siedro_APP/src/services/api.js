const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

let idiomaAtual = 'pt';
export function setApiLanguage(codigo) {
    idiomaAtual = codigo || 'pt';
}

let aoPerderSessao = null;
export function setUnauthorizedHandler(handler) {
    aoPerderSessao = handler;
}

export const CODIGO_EMAIL_NAO_CONFIRMADO = 'EMAIL_NAO_CONFIRMADO';

export class ApiError extends Error {
    constructor(message, status, codigo = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.codigo = codigo;
    }
}

async function lerResposta(response, autenticada) {
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === 401 && autenticada && aoPerderSessao) {
            aoPerderSessao(data?.message);
        }
        throw new ApiError(data?.message || `Erro ${response.status}`, response.status, data?.codigo || null);
    }

    return data;
}

async function request(endpoint, { token, headers, ...options } = {}) {
    let response;
    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Accept-Language': idiomaAtual,
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(headers || {}),
            },
        });
    } catch (e) {
        throw new ApiError(null, 0);
    }

    return lerResposta(response, !!token);
}

export const api = {
    login: (email, password) =>
        request('/Auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

    register: (nome, email, password) =>
        request('/Auth/register', { method: 'POST', body: JSON.stringify({ nome, email, password }) }),

    confirmEmail: (email, codigo) =>
        request('/Auth/confirm-email', { method: 'POST', body: JSON.stringify({ email, codigo }) }),

    resendConfirmation: (email) =>
        request('/Auth/resend-confirmation', { method: 'POST', body: JSON.stringify({ email }) }),

    forgotPassword: (email) =>
        request('/Auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),

    logout: (token) => request('/Auth/logout', { method: 'POST', token }),

    getMe: (token) => request('/Auth/me', { token }),

    updateProfile: (token, profileData) =>
        request('/Auth/update-profile', { method: 'PUT', token, body: JSON.stringify(profileData) }),

    uploadImage: async (token, imageUri) => {
        const formData = new FormData();

        if (typeof window !== 'undefined' && window.document) {
            const blobResponse = await fetch(imageUri);
            const blob = await blobResponse.blob();
            const filename = imageUri.split('/').pop() || 'profile.jpg';
            formData.append('image', blob, filename);
        } else {
            const filename = imageUri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1].toLowerCase() === 'jpg' ? 'jpeg' : match[1].toLowerCase()}` : 'image/jpeg';
            formData.append('image', { uri: imageUri, name: filename, type });
        }

        let response;
        try {
            response = await fetch(`${API_BASE_URL}/Auth/upload-image`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'Accept-Language': idiomaAtual },
                body: formData,
            });
        } catch (e) {
            throw new ApiError(null, 0);
        }
        return lerResposta(response, true);
    },

    getIdiomas: () => request('/Idiomas'),

    getNiveis: () => request('/Niveis'),

    getDashboard: (token, idiomaCodigoIso) => request(`/Game/dashboard/${idiomaCodigoIso}`, { token }),

    getLimiteIA: (token) => request('/Game/limite-ia', { token }),

    getPerguntas: (token, faseId, idiomaId) =>
        request(`/Game/perguntas?faseId=${faseId}${idiomaId ? `&idiomaId=${idiomaId}` : ''}`, { token }),

    responderFase: (token, faseId, respostas) =>
        request('/Game/responder', { method: 'POST', token, body: JSON.stringify({ faseId, respostas }) }),

    getRankingGlobal: (token) => request('/Ranking/global', { token }),

    getRankingGlobalPorIdioma: (token, idioma) => request(`/Ranking/global/idioma/${idioma}`, { token }),

    getRankingPorNivel: (token, nivelId, idioma) => request(`/Ranking/nivel/${nivelId}/idioma/${idioma}`, { token }),
};
