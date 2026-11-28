# M10 - Projeto final

## Objetivo
Construir um assistente local com RAG + MCP + agente validado por Zod, rodando 100% offline.

## Pré-requisito
Todos os módulos anteriores (M0-M9).

## Teoria (resumo)

### O projeto final combina tudo:
- **RAG** (M6): busca documentos locais para embasar respostas.
- **MCP** (M5): tools para ler arquivos, consultar SQLite, fazer HTTP.
- **Agente com Zod** (M4): saída estruturada, retry, limites de passos/tokens, confirmação humana.
- **Segurança** (M8): detecção de prompt injection, allowlist de tools, sandbox.
- **Produção** (M9): Docker, monitoramento.

### 100% offline
Todos os componentes (modelo, embeddings, banco, tools) rodam localmente. Não há chamada para nuvem de terceiros.

## Passo a passo

```bash
# O projeto final está em labs/m10-assistente-final
pnpm install
pnpm start
```

## Lab pronto
Veja `labs/m10-assistente-final/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Componente não inicia | Verifique dependências na ordem: Ollama → API → Agente |
| Resposta fora do formato | Zod retry corrige automaticamente |

## Checklist final
- [ ] Assistente roda 100% offline
- [ ] RAG recupera documentos locais
- [ ] MCP tools funcionam
- [ ] Agente valida saída com Zod
- [ ] Segurança (prompt injection) bloqueada
