# app

Aqui ficam **as rotas (telas) do sistema**. Cada pasta vira um pedaço da URL, e a tela aparece quando a pasta tem um `page.tsx`.

```
app/
├── layout.tsx            → estrutura comum a todas as telas (fonte, <html>, <body>)
├── page.tsx              → tela inicial (/)
├── globals.css           → cores, fontes e tamanhos da identidade visual
└── criancas/
    ├── page.tsx          → /criancas
    ├── [id]/page.tsx     → /criancas/123 (o [id] é a parte que muda)
    └── _components/      → componentes usados só nessa tela
```

## Arquivos especiais do Next

| Arquivo         | Para que serve                                       |
| --------------- | ---------------------------------------------------- |
| `page.tsx`      | O conteúdo da tela                                   |
| `layout.tsx`    | O que envolve a tela e as telas de dentro (menu etc.)|
| `loading.tsx`   | O que aparece enquanto a tela carrega                |
| `error.tsx`     | O que aparece quando dá erro na tela                 |
| `not-found.tsx` | Página "não encontrado"                              |

## Regras

- **A tela só monta as peças.** Lógica, chamadas à API e componentes reutilizáveis ficam nas outras pastas (`components`, `services`, `hooks`, `lib`).
- Componente que **só uma tela usa** pode ficar dentro dela, numa pasta `_components` (o `_` diz ao Next que não é rota). Se outra tela precisar dele, mova para `components/`.
- Pastas entre parênteses, como `(painel)`, agrupam telas que compartilham o mesmo layout **sem aparecer na URL**. Ex.: `app/(painel)/criancas/page.tsx` continua sendo `/criancas`.
- Nome de pasta de rota em português, minúsculo e com hífen: `cadastro-crianca`, não `CadastroCrianca`.
