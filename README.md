# Frontend - Casa São Domingos Sávio

Frontend do sistema de gestão da Casa São Domingos Sávio (Next.js + React).

Para rodar:

```bash
npm install
npm run dev
```

Depois é só abrir http://localhost:3000.

## Organização das pastas

Cada pasta tem um `README.md` explicando o que vai nela. Resumo:

| Pasta            | O que vai nela                                                         |
| ---------------- | ---------------------------------------------------------------------- |
| `app/`           | As telas (rotas) do sistema e o `globals.css` com a identidade visual  |
| `components/ui/` | Peças básicas reutilizáveis: botão, input, cartão, tabela...           |
| `components/layout/` | Moldura das telas: menu lateral, barra superior...                 |
| `services/`      | Chamadas à API do backend                                              |
| `hooks/`         | Hooks React personalizados (`useAlgumaCoisa`)                          |
| `lib/`           | Funções utilitárias (formatar data, validar CPF...)                    |
| `types/`         | Tipos do TypeScript dos dados do sistema                               |
| `constants/`     | Valores fixos: rotas, itens do menu, opções de selects                 |
| `public/`        | Imagens e arquivos estáticos (logo, ícones). Tudo aqui fica acessível pela URL: `public/logo.png` vira `/logo.png` |

Para importar, use o atalho `@/` a partir da raiz do projeto:

```ts
import { Botao } from "@/components/ui/Botao";
import { listarCriancas } from "@/services/criancas";
```

## Branches

Cada um trabalha na **sua própria branch**, com o seu nome. Não precisa criar uma branch por funcionalidade: faça tudo na sua.

- `main`: versão estável. **Ninguém mexe direto aqui.**
- `dev`: onde o trabalho de todo mundo se junta. **Também não commita direto aqui.**
- `lucas`, `rodolfo`, `pedro`: a branch de cada um. **É aqui que vocês commitam.**

### Criando a sua branch (só na primeira vez)

```bash
git checkout dev
git pull
git checkout -b seu-nome
git push -u origin seu-nome
```

### No dia a dia

Antes de começar, traga o que os outros já subiram para o `dev`:

```bash
git checkout seu-nome
git pull origin dev
```

Depois de trabalhar:

```bash
git add .
git commit -m "feat: cria a tela de login"
git push
```

### Mandando para o dev

Quando terminar uma parte, abra um **Pull Request** no GitHub da sua branch para o `dev` e me avise para revisar. Depois do merge, continue trabalhando na mesma branch.

## Commits

Use o formato `tipo: o que foi feito`, em português e com o verbo no presente:

| Tipo       | Quando usar                               | Exemplo                                      |
| ---------- | ----------------------------------------- | -------------------------------------------- |
| `feat`     | Algo novo (tela, componente)              | `feat: cria o card de métrica`               |
| `fix`      | Correção de erro                          | `fix: corrige o menu no celular`             |
| `style`    | Só visual (cor, espaçamento, alinhamento) | `style: ajusta o espaçamento do formulário`  |
| `refactor` | Melhora o código sem mudar o que faz      | `refactor: separa o menu em componentes`     |
| `docs`     | Documentação                              | `docs: explica como rodar o projeto`         |
| `chore`    | Configuração, dependências                | `chore: instala a biblioteca de gráficos`    |

Algumas dicas:

- Faça commits pequenos, um para cada coisa que terminar. É melhor `feat: cria o botão principal` e depois `feat: cria o input` do que um commit gigante com tudo.
- A mensagem tem que explicar o que mudou. Evite `ajustes`, `teste` ou `commit`.
- Antes de commitar, confira se o projeto roda (`npm run dev`) e se não tem erro no `npm run lint`.

## Cores e estilos

Use sempre as variáveis do `app/globals.css`. Não coloque cor, fonte ou tamanho fixo no código. Tem um cartão no Trello (lista UTILS) explicando como usar.
