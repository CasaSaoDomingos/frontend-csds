# components

Componentes React **reutilizáveis**, usados em mais de uma tela.

| Pasta     | O que vai nela                                                                    |
| --------- | --------------------------------------------------------------------------------- |
| `ui/`     | Peças básicas da identidade visual: botão, input, cartão, tabela, modal, badge... |
| `layout/` | A estrutura da tela: menu lateral, barra superior, rodapé, container da página    |
| `matriculas/` | Formulário de matrícula em várias oficinas, usado na tela de Matrículas e na ficha do aluno (os dados vêm do hook `useMatricularEmOficinas`) |

Componente que só uma tela usa fica dentro da própria rota, em `app/<rota>/_components/` (veja `app/README.md`).

## Regras

- Um componente por arquivo, com nome em PascalCase: `Botao.tsx`, `CartaoMetrica.tsx`.
- Use sempre os tokens do `app/globals.css` (`bg-primaria`, `rounded-cartao`, `text-titulo-cartao`...). Nada de cor ou tamanho fixo.
- O componente recebe dados por props; ele **não busca dados sozinho** (isso é papel da tela, usando `services/`).
