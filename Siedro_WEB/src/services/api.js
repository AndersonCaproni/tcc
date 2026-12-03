import api from "./axios";

export const verificarCodigo = async (codigo) => {
    var response = await api.get(`Auth/validate-reset-code/${codigo}`);
    return response.data;
};

export const enviarContato = async (contato) => {
    var response = await api.post("Contato", {
        nome: contato?.nome,
        email: contato?.email,
        tipo: contato?.tipo,
        assunto: contato?.assunto,
        mensagem: contato?.mensagem,
        pagina: contato?.pagina,
        dispositivo: contato?.dispositivo,
    });
    return response.data;
};

export const redefinirSenha = async (resetPassword) => {
    var response = await api.post("Auth/reset-password", {
        codigo: resetPassword?.codigo,
        novaSenha: resetPassword?.novaSenha,
        confirmarSenha: resetPassword?.confirmarSenha,
    });
    return response.data;
};