# Frontend - Casa São Domingos Sávio

Frontend do sistema de gestão da Casa São Domingos Sávio (Next.js + React).

Para rodar:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Depois é só abrir http://localhost:3000.

O `.env.local` guarda as configurações da sua máquina, como o endereço da API, e não vai para o Git. O `.env.example` mostra o que precisa ter nele. Para as telas funcionarem, o [backend](https://github.com/CasaSaoDomingos/backend-csds) precisa estar rodando na porta 3333.

## Dados para testar

Para ver as telas cheias de dados fictícios (alunos, aulas com chamada, ranking, relatos, nutrição), rode a demonstração do [database-csds](https://github.com/CasaSaoDomingos/database-csds) no mesmo banco do backend: `npm run db:seed:demo`. Os usuários e a senha de teste estão no README de lá. Para apagar tudo e deixar só o administrador: `npm run db:limpar -- --confirmar`.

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

Cada parte do trabalho tem **a sua própria branch**, criada a partir da `dev`, no mesmo padrão do backend. **Não use mais a branch com o seu nome.**

| Branch     | Para que serve                                                       |
| ---------- | -------------------------------------------------------------------- |
| `main`     | Versão estável. **Ninguém mexe direto aqui.**                        |
| `dev`      | Onde o trabalho de todo mundo se junta. **Também não commita aqui.** |
| `feat/...` | Algo novo. Ex.: `feat/tela-login`, `feat/lista-alunos`               |
| `fix/...`  | Correção. Ex.: `fix/paginacao-alunos`                                |

Use nomes curtos, em minúsculas e com hífen. Uma branch por parte: terminou, abriu o PR, a próxima parte vai numa branch nova.

### Só na primeira vez

Configure o Git para o `pull` juntar as mudanças com merge:

```bash
git config --global pull.rebase false
```

### Começando uma parte nova

Confira se não há nada pendente (tem que aparecer `nothing to commit, working tree clean`):

```bash
git status
```

Atualize a `dev` e crie a sua branch a partir dela:

```bash
git switch dev
git pull origin dev
npm install
git switch -c feat/nome-da-parte
```

### No dia a dia

Depois de trabalhar:

```bash
git add .
git commit -m "feat: cria a tela de login"
git push
```

No primeiro push da branch, use `git push -u origin feat/nome-da-parte`.

Se entrou coisa nova na `dev` enquanto você trabalhava, traga para a sua branch:

```bash
git pull origin dev
```

Se aparecer **`CONFLICT`**, não apague o código dos outros para "resolver": pare e me chame.

### Mandando para a dev

Quando terminar a parte:

1. Rode `npm run lint`, `npm run build` e `npm run typecheck`. Os três têm que passar sem erro: o GitHub roda os mesmos comandos em todo PR (check **CI**) e um PR com o check vermelho não entra.
2. Faça `git pull origin dev` e depois `git push`.
3. No GitHub, abra um **Pull Request** da sua branch para a `dev`. **Confira se a base é `dev`, nunca `main`.**
4. Me avise para revisar. **Não clique em Merge**: a revisão e o merge são com a gente.
5. Depois do merge, volte para a `dev`, atualize e crie a branch da próxima parte. A antiga pode ser apagada com `git branch -d feat/nome-da-parte`.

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

## Ícones

Os ícones do sistema são do [Lucide](https://lucide.dev), pelo pacote `lucide-react`, que já está instalado. **Não use outra biblioteca de ícones** nem cole SVG copiado de sites. As regras e exemplos estão em [`components/ui/README.md`](components/ui/README.md#ícones).
