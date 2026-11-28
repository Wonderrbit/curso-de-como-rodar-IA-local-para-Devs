# Lab M4 - Agente com saída estruturada (Zod) e limites

Agente que valida saída com Zod, faz retry devolvendo o erro ao modelo, e respeita limites de passos, orçamento de tokens e allowlist de tools.

## Como rodar
```bash
pnpm install
pnpm start
```

O lab simula um agente que responde perguntas com saída estruturada JSON.

## Como testar
```bash
pnpm test
```

Valida schemas Zod, retry e limites sem precisar do Ollama.
