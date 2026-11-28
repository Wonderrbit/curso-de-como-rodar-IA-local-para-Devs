import { strict as assert } from "node:assert";
import {
  chunkar,
  embeddingSimples,
  buscar,
  recallAtK,
  fidelidade,
  DOCUMENTOS,
  chunks,
} from "./rag.js";

console.log(">>> Testes do lab M6 - RAG atômico\n");

// 1. Chunking atômico
const pedaços = chunkar("Uma frase curta. Outra frase também curta para teste de chunking.", 40);
assert.ok(pedaços.length >= 1, "deve gerar pelo menos 1 chunk");
console.log("✓ Chunking:", pedaços.length, "chunks");

// 2. Embedding simulado
const v1 = embeddingSimples("texto de teste");
const v2 = embeddingSimples("texto de teste");
assert.deepStrictEqual(v1, v2, "mesmo texto deve gerar mesmo vetor");
assert.strictEqual(v1.length, 8, "vetor deve ter 8 dimensões");
console.log("✓ Embedding simulado determinístico,", v1.length, "dimensões");

// 3. Busca retorna chunks relevantes
const resultados = buscar("instalar Ollama", 3);
assert.ok(resultados.length >= 1, "deve retornar resultados");
const temDoc1 = resultados.some((r) => r.documentoId === "doc1");
assert.ok(temDoc1, "deve encontrar doc1 (Ollama)");
console.log("✓ Busca encontrou doc1 (Ollama)");

// 4. recall@k
const rec = recallAtK(["doc1"], resultados, 3);
assert.ok(rec >= 0 && rec <= 1, "recall deve estar entre 0 e 1");
console.log("✓ recall@3:", rec.toFixed(2));

// 6. fidelidade
const fid = fidelidade("Ollama instalado em https://ollama.com/download", resultados);
assert.ok(fid >= 0 && fid <= 1, "fidelidade deve estar entre 0 e 1");
console.log("✓ fidelidade:", fid.toFixed(2));

// 7. Total de chunks
assert.ok(chunks.length > DOCUMENTOS.length, "deve gerar mais chunks que documentos");
console.log("✓ Chunks:", chunks.length, "de", DOCUMENTOS.length, "documentos");

console.log("\n>>> Todos os testes passaram!");
