# Lab M5 - Servidor MCP com tools validadas por Zod

Servidor MCP simplificado com 3 tools: ler arquivo, consultar SQLite, fazer requisição HTTP. Cada tool valida argumentos com Zod.

## Como rodar
```bash
pnpm install
pnpm start
```

O servidor sobe e expõe as tools. O lab testa cada tool diretamente.

## Como testar
```bash
pnpm test
```

Valida schemas Zod e execução das tools sem precisar de cliente MCP real.
