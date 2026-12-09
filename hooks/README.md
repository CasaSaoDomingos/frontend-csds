# hooks

**Hooks React personalizados**: lógica de componente que se repete em vários lugares e que usa `useState`, `useEffect` etc.

Exemplos: `useDebounce.ts` (esperar o usuário parar de digitar na busca), `usePaginacao.ts`, `useModal.ts` (abrir/fechar).

## Regras

- O nome do arquivo e da função sempre começa com `use`: `useDebounce.ts` → `export function useDebounce()`.
- Hooks só funcionam em componentes do cliente (arquivos com `"use client"` no topo).
- Se a função não usa nenhum hook do React, ela não é um hook: vai para `lib/`.
