# M6 - RAG com chunks atômicos + contextual retrieval

## Objetivo
Implementar RAG completo: chunking atômico, contexto gerado por chunk, embeddings locais, busca híbrida (BM25 + vetorial) com reranking, e avaliação (recall@k, fidelidade).

## Pré-requisito
Concluído M2 (embeddings locais via Ollama) e M3 (cache, observabilidade).

## Teoria (resumo)

### Chunking atômico
Dividir documentos em chunks pequenos e independentes (atômicos), cada um com significado completo.

### Contextual retrieval
Para cada chunk, gerar um contexto (resumo do documento + posição) que é indexado junto com o chunk, melhorando a recuperação.

### Embeddings locais
Usar modelo de embeddings rodando localmente (ex.: nomic-embed-text via Ollama).

### Busca híbrida
Combinar busca vetorial (semântica) com BM25 (palavras-chave) e reranking para melhorar precisão.

### Avaliação
- **recall@k**: fração de documentos relevantes encontrados nos top-k.
- **fidelidade**: se a resposta gerada é suportada pelos chunks recuperados.

## Passo a passo

```bash
# Exemplo de embedding via Ollama
curl http://localhost:11434/api/embeddings \
  -d '{"model": "nomic-embed-text", "prompt": "texto para embedar"}'
```

## Lab pronto
Veja `labs/m6-rag-atomico/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Nenhum chunk relevante | Aumente o chunk size ou use busca híbrida |
| Resposta alucinada | Use reranking e avalie fidelidade |

## Checklist final
- [ ] Chunking atômico implementado
- [ ] Busca híbrida (BM25 + vetorial) funcionando
- [ ] Avaliação recall@k e fidelidade implementada
- [ ] Lab com dataset de exemplo executado
