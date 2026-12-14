
/** Centraliza as requisições HTTP, os erros da API e a renovação dos tokens. */
import { lerToken, lerRefreshToken, salvarTokens, limparTokens } from "@/lib/sessao";
export class ErroApi extends Error {
    constructor(mensagem: string, public status: number) {
        super(mensagem);
    }
}
type Opcoes = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
};
// Monta a requisição HTTP com o token de acesso e o corpo JSON.
function enviar(caminho: string, opcoes: Opcoes = {}) {
    const token = lerToken();
    return fetch(`${process.env.NEXT_PUBLIC_API_URL}${caminho}`, {
        method: opcoes.method ?? "GET",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: opcoes.body === undefined ? undefined : JSON.stringify(opcoes.body)
    });
}
// Compartilha uma única renovação entre chamadas simultâneas.
let renovacao: Promise<boolean> | null = null;
// Solicita novos tokens e verifica se a sessão original ainda está ativa.
async function renovar() {
    const refreshToken = lerRefreshToken();
    if (!refreshToken)
        return false;
    const resposta = await enviar("/auth/refresh", {
        method: "POST",
        body: { refreshToken }
    });
    if (!resposta.ok)
        return false;
    const dados = await resposta.json();
    if (lerRefreshToken() !== refreshToken)
        return false;
    salvarTokens(dados.token, dados.refreshToken);
    return true;
}
// Executa a chamada, tenta renovar a sessão em caso de 401 e trata erros HTTP.
export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
    const anterior = lerToken();
    let resposta = await enviar(caminho, opcoes);
    if (resposta.status === 401 && (!caminho.startsWith("/auth/") || caminho === "/auth/me")) {
        if (lerToken() && lerToken() !== anterior)
            resposta = await enviar(caminho, opcoes);
        else {
            renovacao ??= renovar().catch(() => false).finally(() => {
                renovacao = null;
            });
            if (await renovacao)
                resposta = await enviar(caminho, opcoes);
        }
    }
    if (!resposta.ok) {
        if (resposta.status === 401 && caminho !== "/auth/login") {
            limparTokens();
            window.dispatchEvent(new Event("csds:sair"));
        }
        const erro = await resposta.json().catch(() => null);
        throw new ErroApi(erro?.message ?? "Não foi possível falar com o servidor.", resposta.status);
    }
    return resposta.status === 204 ? undefined as T : resposta.json() as Promise<T>;
}
