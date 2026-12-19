# components/layout

As partes que formam **a moldura das telas** e se repetem em todas elas.

Exemplos: `MenuLateral.tsx`, `BarraSuperior.tsx`, `CabecalhoPagina.tsx` (título + botões da página), `ContainerPagina.tsx`.

Eles são usados dentro dos `layout.tsx` da pasta `app/`.

## Botão "Voltar"

Toda página aberta a partir de outra (ficha do aluno, edição, evolução nutricional, chamada, oficina, relato) começa com o `BotaoVoltar`, acima do título:

```tsx
<BotaoVoltar padrao={destinoDoMenu(ROTAS.alunos)} />
```

- Se a página anterior no histórico da aba é do painel, ele volta no histórico, e ela reaparece com os mesmos filtros. O texto diz para onde vai (ex.: "Voltar para Frequência"). Quem informa a página anterior é a Navigation API do navegador (`lib/historicoNavegacao.ts`).
- Se ela entrou direto (link colado, nova aba) ou o navegador não tem essa API, ele leva para `padrao`, a página "pai".
- Página nova que não está no menu: acrescente o nome dela em `PAGINAS_INTERNAS`, no `hooks/useVoltar.ts`.
- Com `fixo`, o botão leva sempre para `padrao` (volta no histórico só se a página anterior for ela).

### Páginas abertas pelo painel

Os cartões do painel abrem páginas do menu com `?origem=painel` no endereço (veja `doPainel`, em `app/(painel)/painel/_components/destinos.ts`). Nesses casos o layout mostra sozinho o "Voltar para Painel" (`VoltarAoPainel`), sem precisar colocar o botão em cada página. Os filtros que o cartão aplica (ex.: `?status=NOVO` em Relatos) são lidos pela página com o `useFiltroDaUrl`.
