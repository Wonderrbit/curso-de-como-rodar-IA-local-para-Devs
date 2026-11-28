# Lab M0 - check-hardware

Este script verifica o hardware do aluno (VRAM, RAM, CPU) e recomenda um modelo de IA local adequado para rodar no Ollama.

## Como rodar
```bash
pnpm install
pnpm start
```

## Como testar
```bash
pnpm test
```

Saída esperada: um resumo do hardware detectado e a recomendação de modelo (ex.: `llama3.2:3b`, `qwen2.5:7b`, etc.).
