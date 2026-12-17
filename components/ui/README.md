# components/ui

As **peças básicas** do sistema, seguindo o Guia de Identidade Visual. São os "blocos de Lego" que todas as telas usam.

Exemplos: `Botao.tsx`, `Input.tsx`, `Select.tsx`, `Cartao.tsx`, `CartaoMetrica.tsx`, `Tabela.tsx`, `Modal.tsx`, `Badge.tsx`, `Avatar.tsx`.

## Regras

- São genéricos: **não sabem nada do negócio**. Um `Botao` não sabe que vai salvar uma criança; ele só recebe o texto e o `onClick`.
- Variações via props (`variante="primaria" | "secundaria"`, `tamanho="sm" | "md"`), não criando um componente novo para cada caso.
- Antes de criar um, veja se já não existe aqui.

## Ícones

O padrão é o [Lucide](https://lucide.dev) (`lucide-react`). Para achar um ícone, pesquise em inglês no site (ex.: "user", "calendar", "plus") e importe pelo nome que aparece lá:

```tsx
import { Plus, Search, Users } from "lucide-react";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";

<Botao icone={<Plus size={16} aria-hidden />}>Novo aluno</Botao>

<Input label="Buscar" icone={<Search size={16} aria-hidden />} />

<CartaoMetrica titulo="Alunos ativos" valor={128} icone={<Users size={20} aria-hidden />} />
```

**Regras:**

| Regra | Como |
| --- | --- |
| Importe só o ícone que vai usar, pelo nome | `import { Plus } from "lucide-react"` (nunca `import * as Icones`) |
| Tamanho: **16** em botões, campos e tabelas; **20** em cartões e no menu; **24** em destaques | `size={16}` |
| A cor vem do texto em volta, então use os tokens do `globals.css` | `<Plus className="text-primaria" />` (nada de `color="#6e9b27"`) |
| Mantenha a espessura padrão do traço | Não mude o `strokeWidth` |
| Ícone ao lado de texto é decorativo | `aria-hidden` |
| Botão **só com ícone** precisa dizer o que faz | `<button aria-label="Excluir medição"><Trash2 size={16} aria-hidden /></button>` |
| Os componentes recebem o ícone pronto pela prop `icone` | `Botao`, `Input` e `CartaoMetrica` já aceitam |
