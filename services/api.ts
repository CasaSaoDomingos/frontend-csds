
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
// Usa a renovação em andamento ou começa uma, para todas as chamadas esperarem a mesma.
function renovarUmaVez() {
    renovacao ??= renovar().catch(() => false).finally(() => {
        renovacao = null;
    });
    return renovacao;
}
// Lê a validade (exp) do token sem conferir a assinatura: serve só para renovar antes de vencer.
function tokenVencido(token: string) {
    try {
        const carga = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        return typeof carga.exp === "number" && carga.exp * 1000 <= Date.now() + 10000;
    }
    catch {
        return false;
    }
}
// Executa a chamada, tenta renovar a sessão em caso de 401 e trata erros HTTP.
export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
    const podeRenovar = !caminho.startsWith("/auth/") || caminho === "/auth/me";
    // Com o token já vencido, renova antes de enviar: a resposta 401 apareceria
    // como erro no console do navegador, mesmo dando certo na segunda tentativa.
    const atual = lerToken();
    if (podeRenovar && atual && tokenVencido(atual) && lerRefreshToken())
        await renovarUmaVez();
    const anterior = lerToken();
    let resposta = await enviar(caminho, opcoes);
    if (resposta.status === 401 && podeRenovar) {
        if (lerToken() && lerToken() !== anterior)
            resposta = await enviar(caminho, opcoes);
        else if (await renovarUmaVez())
            resposta = await enviar(caminho, opcoes);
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
