# IA Local para Devs

Curso pago MASTIGADO para devs que nunca rodaram IA local. Cada módulo: objetivo, pré-requisito, teoria em ≤1 página, passo a passo com comandos copiáveis, lab pronto, erros comuns e checklist final.

## Módulos

| Módulo | Título | Tempo estimado | Lab |
|--------|--------|----------------|-----|
| M0 | Mapa do território: o que é IA local, quando vale a pena, custos, privacidade | 1h | check-hardware |
| M1 | Hardware e escolha de modelo: VRAM/RAM, quantização, contexto | 1h | check-hardware |
| M2 | Instalar e rodar: Ollama e llama.cpp, baixar modelos, API OpenAI, benchmark | 2h | rodar-ollama |
| M3 | Arquitetura de app com IA local: camadas, streaming, fila, cache, observabilidade | 2h | app-basico |
| M4 | Saída estruturada e autonomia com Zod | 2h | agente-zod |
| M5 | MCP: servidor MCP com TypeScript + Zod | 2h | mcp-servidor |
| M6 | RAG com chunks atômicos + contextual retrieval | 3h | rag-atomico |
| M7 | Fine-tuning: LoRA/QLoRA, exportar para GGUF, rodar no Ollama | 3h | fine-tuning |
| M8 | Segurança e qualidade: prompt injection, sandbox, evals | 2h | segredos |
| M9 | Produção: Docker, atualização de modelos, monitoramento | 2h | producao |
| M10 | Projeto final: assistente local com RAG + MCP + agente Zod, 100% offline | 4h | assistente-final |

## Como rodar tudo em 10 minutos
1. `git clone` este repositório
2. `cp .env.example .env` e preencha a chave Asaas
3. `pnpm install` (raiz)
4. `pnpm --filter api dev` (ou `docker compose up`)
5. Acesse `http://localhost:3333/health`

Ver README de cada lab para instruções específicas.

## Pré-requisitos
- Node 20+
- pnpm 9+
- Docker (opcional, para `docker compose up`)
