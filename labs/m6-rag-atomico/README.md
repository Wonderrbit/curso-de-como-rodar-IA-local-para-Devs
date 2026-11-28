# Lab M6 - RAG com chunks atômicos + busca híbrida

Implementa chunking atômico, embeddings locais (simulados), busca híbrida BM25+vetorial com reranking, e avaliação recall@k.

## Como rodar
```bash
pnpm install
pnpm start
```

O lab indexa um dataset de exemplo e responde perguntas usando RAG.

## Como testar
```bash
pnpm test
```

Valida chunking, busca e avaliação sem precisar de modelo de embedding real.
