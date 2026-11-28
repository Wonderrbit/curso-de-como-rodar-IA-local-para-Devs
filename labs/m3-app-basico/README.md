# Lab M3 - App básico com camadas, streaming, fila, cache, observabilidade

Aplicação Node que chama o Ollama com streaming, fila de concorrência 1, cache por hash e logs de observabilidade.

## Pré-requisito
- Ollama instalado e rodando (`ollama serve`)
- Modelo baixado (`ollama pull llama3.2:3b`)

## Como rodar
```bash
pnpm install
pnpm start
```

O lab vai enviar um prompt ao Ollama com streaming e mostrar tokens/s.

## Como testar (sem Ollama real)
```bash
pnpm test
```

Valida a lógica de cache, fila e observabilidade sem precisar do Ollama.
