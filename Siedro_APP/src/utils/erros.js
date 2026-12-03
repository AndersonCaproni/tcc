export function mensagemDeErro(error, t, chavePadrao = 'error_generic') {
    if (!error || error.status === 0 || !error.message) {
        return error && error.status === 0 ? t('error_network') : t(chavePadrao);
    }
    return error.message;
}
