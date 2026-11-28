import { strict as assert } from "node:assert";
import {
  cacheKey,
  cacheGet,
  cacheSet,
  enfileirar,
  gerarResposta,
  registrar,
  logs,
} from "./app.js";

console.log(">>> Testes do lab M3 - App básico\n");

// 1. Cache
const chave = cacheKey("llama3.2:3b", "qualquer prompt");
assert.ok(chave.length === 16, "chave deve ter 16 caracteres");
assert.ok(cacheGet(chave) === undefined, "cache vazio inicialmente");
cacheSet(chave, "valor qualquer");
assert.strictEqual(cacheGet(chave), "valor qualquer", "cache deve devolver valor");
console.log("✓ Cache: set/get funciona");

// 2. Fila executa tarefas em ordem
const ordem = [];
await enfileirar(() => { ordem.push(1); return 1; });
await enfileirar(() => { ordem.push(2); return 2; });
assert.deepStrictEqual(ordem, [1, 2], "fila deve executar em ordem");
console.log("✓ Fila: ordem preservada", ordem);

// 3. gerarResposta usa cache na segunda chamada
logs.length = 0;
await gerarResposta("modelo-teste", "prompt fixo");
await gerarResposta("modelo-teste", "prompt fixo");
const hits = logs.filter((l) => l.evento === "cache_hit");
const concluidas = logs.filter((l) => l.evento === "requisicao_concluida");
assert.strictEqual(hits.length, 1, "deve haver 1 cache hit");
assert.strictEqual(concluidas.length, 1, "deve haver 1 chamada ao modelo");
console.log("✓ gerarResposta: 1 chamada + 1 cache hit");

// 4. Observabilidade registra eventos
assert.ok(logs.some((l) => l.evento === "requisicao_iniciada"), "deve registrar início");
console.log("✓ Observabilidade: eventos registrados");

console.log("\n>>> Todos os testes passaram!");
