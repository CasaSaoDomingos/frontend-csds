
/** Armazena, recupera e remove os tokens no navegador. */
// Tokens locais, conforme contrato da issue.
export const lerToken = () => localStorage.getItem("csds:token");
export const lerRefreshToken = () => localStorage.getItem("csds:refreshToken");
// Persiste os dois tokens no armazenamento local.
export function salvarTokens(token: string, refreshToken: string) {
    localStorage.setItem("csds:token", token);
    localStorage.setItem("csds:refreshToken", refreshToken);
}
// Remove os tokens para impedir o uso posterior da sessão local.
export function limparTokens() {
    localStorage.removeItem("csds:token");
    localStorage.removeItem("csds:refreshToken");
}
