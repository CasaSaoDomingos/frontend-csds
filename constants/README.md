# constants

**Valores fixos** do sistema, que não mudam enquanto ele roda.

Exemplos: `rotas.ts` (caminhos das telas: `ROTAS.criancas = "/criancas"`), `menu.ts` (itens do menu lateral: nome, ícone e rota), `opcoes.ts` (listas de selects, como turnos ou status).

## Regras

- Escreva o valor **uma vez só** aqui e importe onde precisar, em vez de repetir o texto em vários arquivos.
- Nada de senha, token ou endereço de API: isso é variável de ambiente (`.env.local`).
