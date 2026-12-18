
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

/** Pede o e-mail de recuperação. A resposta é a mesma exista ou não o e-mail (não revela quem tem conta). */
export async function pedirRecuperacaoSenha(email: string) {
    const resposta = await api<{ message: string }>("/auth/esqueci-senha", { method: "POST", body: { email } });
    return resposta.message;
}

/** Troca a senha com o token do link do e-mail (vale uma vez, por pouco tempo). */
export async function redefinirSenha(tokenRecuperacao: string, novaSenha: string, confirmarSenha: string) {
    const resposta = await api<{ message: string }>("/auth/redefinir-senha", {
        method: "POST",
        body: { tokenRecuperacao, novaSenha, confirmarSenha },
    });
    return resposta.message;
}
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
