# types

**Tipos do TypeScript** que descrevem os dados do sistema e são usados em vários lugares.

Exemplos: `crianca.ts` (`Crianca`, `NovaCrianca`), `atividade.ts`, `usuario.ts`.

```ts
export type Crianca = {
  id: number;
  nome: string;
  dataNascimento: string;
};
```

## Regras

- Um arquivo por assunto, com o mesmo nome do arquivo em `services/`.
- Os campos devem bater com o que a API devolve.
- Tipo de props de um componente fica no próprio componente, não aqui.
