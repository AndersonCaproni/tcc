// Cliente HTTP leve baseado em fetch.
// Substitui o axios: o scanner de malware da hospedagem removia parte do
// código do axios no bundle publicado, quebrando o site ("uc is not defined").
// Mantém a mesma interface usada no projeto: api.get/post retornam { data, status }
// e, em caso de erro HTTP, lançam um erro com error.response = { status, data }.

const baseURL = import.meta.env.VITE_API_URL ?? "";

const buildUrl = (url) => {
  if (!baseURL) return url;
  return `${baseURL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
};

const request = async (method, url, body) => {
  const response = await fetch(buildUrl(url), {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // resposta não é JSON; mantém como texto
  }

  if (!response.ok) {
    const error = new Error(`Request failed with status code ${response.status}`);
    error.response = { status: response.status, data };
    throw error;
  }

  return { data, status: response.status };
};

const api = {
  get: (url) => request("GET", url),
  post: (url, body) => request("POST", url, body),
};

export default api;
