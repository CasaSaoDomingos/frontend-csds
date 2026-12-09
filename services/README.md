# services

**Comunicação com o backend (API).** Toda chamada `fetch` para a API fica aqui, nunca solta dentro de tela ou componente.

```
services/
├── api.ts          → configuração base (endereço da API, headers, tratamento de erro)
├── criancas.ts     → listarCriancas(), buscarCrianca(id), criarCrianca(dados)...
└── atividades.ts   → listarAtividades(), ...
```

## Regras

- Um arquivo por assunto do sistema (crianças, atividades, nutrição, usuários...).
- Funções com nome de ação em português: `listarCriancas`, `criarAtividade`.
- Sempre tipadas: recebem e devolvem os tipos de `types/`.
- O endereço da API vem de variável de ambiente (`.env.local`), nunca escrito direto no código.
