# components/ui

As **peças básicas** do sistema, seguindo o Guia de Identidade Visual. São os "blocos de Lego" que todas as telas usam.

Exemplos: `Botao.tsx`, `Input.tsx`, `Select.tsx`, `Cartao.tsx`, `CartaoMetrica.tsx`, `Tabela.tsx`, `Modal.tsx`, `Badge.tsx`, `Avatar.tsx`.

## Regras

- São genéricos: **não sabem nada do negócio**. Um `Botao` não sabe que vai salvar uma criança; ele só recebe o texto e o `onClick`.
- Variações via props (`variante="primaria" | "secundaria"`, `tamanho="sm" | "md"`), não criando um componente novo para cada caso.
- Antes de criar um, veja se já não existe aqui.
