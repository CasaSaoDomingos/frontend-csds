# hooks

**Hooks React personalizados**: lógica de componente que se repete em vários lugares e que usa `useState`, `useEffect` etc.

Exemplos: `useDebounce.ts` (esperar o usuário parar de digitar na busca), `usePaginacao.ts`, `useModal.ts` (abrir/fechar).

## Regras

- O nome do arquivo e da função sempre começa com `use`: `useDebounce.ts` → `export function useDebounce()`.
- Hooks só funcionam em componentes do cliente (arquivos com `"use client"` no topo).
- Se a função não usa nenhum hook do React, ela não é um hook: vai para `lib/`.

Hooks que já existem no projeto, além do `useConsulta` (abaixo):

- `useVoltar`: destino e texto do botão "Voltar" (veja `components/layout/README.md`);
- `useFiltroDaUrl`: valor inicial de um filtro vindo do endereço, como `/relatos?status=NOVO` aberto por um cartão do painel;
- `useMatricularEmOficinas`: dados e envio do formulário de matrícula em várias oficinas.

## Buscar dados da API: `useConsulta`

Toda tela que lê dados da API usa o `useConsulta`, que roda sobre o [SWR](https://swr.vercel.app/pt-BR):

```tsx
const { dados, erro, carregando, recarregar } = useConsulta(["aluno", id], () => buscarAluno(id));
```

- **A chave** (primeiro argumento) dá nome à consulta e leva tudo o que muda o resultado: id, filtros, página. O mesmo nome sempre traz os mesmos dados (`"turmas"` é sempre `listarTurmas()`).
- Telas com a mesma chave fazem uma requisição só, e ao voltar para uma tela os dados aparecem na hora enquanto são conferidos de novo.
- Chave `null` não busca nada (ex.: perfil sem permissão).
- Tela que precisa acompanhar mudanças sem recarregar (ex.: ranking ao vivo): `useConsulta(chave, buscar, { atualizarACada: 10_000 })`. A busca só repete com a aba visível, e a tela só redesenha quando os dados mudam.
- Salvou algo que aparece **na mesma tela**: chame `recarregar()`.
- Salvou algo que **outra tela** mostra: `const atualizar = useAtualizarConsultas()` e depois `atualizar("aluno", "alunos")`.
- Não busque dados com `useEffect`: em desenvolvimento o React roda o efeito duas vezes, e cada busca vai em dobro para a API.
