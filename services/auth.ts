
/** Realiza login, consulta do usuário autenticado e encerramento da sessão. */
import { api } from "@/services/api";
import { salvarTokens, lerRefreshToken, limparTokens } from "@/lib/sessao";
import type { Usuario } from "@/types/usuario";
// Autentica as credenciais e guarda os tokens retornados pela API.
export async function entrar(email: string, senha: string) {
    const resposta = await api<{
        user: Usuario;
        token: string;
        refreshToken: string;
    }>("/auth/login", {
        method: "POST",
        body: {
            email,
            senha
        }
    });
    salvarTokens(resposta.token, resposta.refreshToken);
    return resposta.user;
}
export const buscarUsuarioLogado = () => api<Usuario>("/auth/me");
// Remove os tokens locais e tenta encerrar a sessão no servidor.
export async function sair() {
    const refreshToken = lerRefreshToken();
    limparTokens();
    if (refreshToken)
        await api("/auth/logout", {
            method: "POST",
            body: { refreshToken }
        }).catch(() => {
        });
}
