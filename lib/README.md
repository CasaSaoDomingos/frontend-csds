# lib

**Funções utilitárias** comuns, que não são componentes nem hooks: TypeScript puro.

Exemplos: `formatar.ts` (datas, moeda, CPF, telefone), `validar.ts` (CPF, e-mail), `cn.ts` (juntar classes do Tailwind).

## Regras

- Funções pequenas, que fazem uma coisa só e não dependem de tela nenhuma.
- Sem JSX aqui. Se retorna HTML, é componente (`components/`).
- Agrupe por assunto em um mesmo arquivo em vez de um arquivo por função.
