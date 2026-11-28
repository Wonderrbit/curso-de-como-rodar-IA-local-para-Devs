import { strict as assert } from "node:assert";
import { detectarVRAM, recomendarModelo } from "./check-hardware.js";

console.log(">>> Testes do check-hardware\n");

const hw = detectarVRAM();
assert.ok(hw.totalMemGB, "deve retornar totalMemGB");
assert.ok(hw.freeMemGB, "deve retornar freeMemGB");
assert.ok(hw.cpuCount >= 1, "deve ter pelo menos 1 CPU");
assert.ok(hw.cpuModel, "deve retornar modelo de CPU");
assert.ok(hw.plataforma, "deve retornar plataforma");
console.log("✓ detectarVRAM retorna campos esperados:", JSON.stringify(hw));

const rec = recomendarModelo(hw);
assert.ok(rec.modelo, "deve recomendar um modelo");
assert.ok(rec.quantizacao, "deve indicar quantização");
assert.ok(rec.motivo, "deve explicar o motivo");
console.log("✓ recomendarModelo:", rec.modelo, "-", rec.quantizacao);

console.log("\n>>> Todos os testes passaram!");
