import { strict as assert } from "node:assert";
import { contarTexto, medirTokensPorSegundo, hashModelo } from "./benchmark.js";

console.log(">>> Testes do lab M2 - Benchmark\n");

// 1. Contagem de tokens
const tokens = contarTexto("Olá mundo");
assert.ok(tokens >= 1, "deve contar pelo menos 1 token");
console.log("✓ contarTexto('Olá mundo') =", tokens);

// 2. Tokens por segundo
const resultado = medirTokensPorSegundo("texto de teste com vinte palavras aqui", 1000);
assert.ok(resultado.tokens >= 1, "deve gerar tokens");
assert.ok(resultado.tempoSegundos === 1, "tempo deve ser 1s");
assert.ok(resultado.tokensPorSegundo > 0, "tokens/s deve ser positivo");
console.log(
  `✓ medirTokensPorSegundo: ${resultado.tokens} tokens em ${resultado.tempoSegundos}s = ${resultado.tokensPorSegundo} tok/s`
);

// 3. Hash do modelo
const h = hashModelo("llama3.1:8b");
assert.ok(h.length === 12, "hash deve ter 12 caracteres");
console.log("✓ hashModelo('llama3.1:8b') =", h);

// 4. Tempo maior que zero resulta em tok/s finito
const r2 = medirTokensPorSegundo("x", 100);
assert.ok(isFinite(resultado.tokensPorSegundo), "tok/s deve ser finito");
console.log("✓ tok/s é finito para tempo > 0");

console.log("\n>>> Todos os testes passaram!");
