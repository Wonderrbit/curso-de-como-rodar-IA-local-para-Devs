import { strict as assert } from "node:assert";
import {
  listaQuantizacoes,
  recomendarPorTarefa,
  hardware,
  vramNecessaria,
} from "./escolha-modelo.js";

console.log(">>> Testes do lab M1 - Escolha de modelo\n");

// 1. Lista de quantizações
const quant = listaQuantizacoes();
assert.ok(quant.length >= 3, "deve ter pelo menos Q4, Q5, Q8");
const nomes = quant.map((q) => q.quantizacao);
assert.ok(nomes.includes("Q4_K_M"), "deve incluir Q4_K_M");
assert.ok(nomes.includes("Q5_K_M"), "deve incluir Q5_K_M");
assert.ok(nomes.includes("Q8_0"), "deve incluir Q8_0");
for (const q of quant) {
  assert.ok(q.tamanhoGB > 0, "tamanho deve ser positivo");
  assert.ok(parseFloat(q.vramGB) > q.tamanhoGB, "VRAM deve ser maior que o tamanho");
}
console.log("✓ Quantizações:", nomes.join(", "));

// 2. VRAM maior que tamanho
const vram = vramNecessaria(4.4);
assert.ok(vram > 4.4, "VRAM deve exceder o tamanho do modelo");
console.log("✓ vramNecessaria(4.4) =", vram.toFixed(1), "GB (> 4.4)");

// 3. Recomendação por tarefa
for (const tarefa of ["chat", "codigo", "documentos", "rag"]) {
  const r = recomendarPorTarefa(tarefa);
  assert.ok(r.modelo, `deve recomendar modelo para ${tarefa}`);
  assert.ok(r.tamanho, `deve indicar tamanho para ${tarefa}`);
  assert.ok(r.quantizacao, `deve indicar quantização para ${tarefa}`);
  console.log(`✓ ${tarefa}: ${r.modelo} (${r.tamanho}, ${r.quantizacao})`);
}

// 4. Hardware detectado
const hw = hardware();
assert.ok(hw.totalMemGB, "deve retornar totalMemGB");
assert.ok(hw.plataforma, "deve retornar plataforma");
console.log("✓ Hardware:", hw.totalMemGB, "GB,", hw.plataforma);

console.log("\n>>> Todos os testes passaram!");
