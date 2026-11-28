import { strict as assert } from "node:assert";
import {
  registrarRequisicao,
  obterMetricas,
  healthCheck,
  verificarAtualizacao,
  gerarDockerCompose,
} from "./producao.js";

console.log(">>> Testes do lab M9 - Produção\n");

// 1. Métricas
registrarRequisicao(100, 100);
registrarRequisicao(200, 200, true);
const m = obterMetricas();
assert.strictEqual(m.requisicoes, 2);
assert.strictEqual(m.erros, 1);
assert.strictEqual(m.taxaErroPercentual, "50.00");
assert.strictEqual(m.mediaTokensPorRequisicao, "150.0");
console.log("✓ Métricas: taxa erro", m.taxaErroPercentual, "%, média tokens", m.mediaTokensPorRequisicao);

// 2. Health check
const ok = healthCheck(true, true);
assert.strictEqual(ok.status, "ok");
assert.ok(ok.ollama && ok.api);
const deg = healthCheck(false, true);
assert.strictEqual(ok.status, "ok");
assert.strictEqual(deg.status, "degradado");
console.log("✓ Health check: ok/degradado funciona");

// 3. Atualização de modelo
const atualizado = verificarAtualizacao("llama3.1:8b", "llama3.1:8b");
assert.ok(!atualizado.precisaAtualizar);
assert.strictEqual(atualizado.acao, "nenhuma");

const pendente = verificarAtualizacao("llama3.1:7b", "llama3.1:8b");
assert.ok(pendente.precisaAtualizar);
assert.ok(pendente.acao.includes("ollama pull"));
console.log("✓ Atualização de modelo detectada corretamente");

// 4. Docker Compose
const dc = gerarDockerCompose();
assert.ok(dc.includes("ollama"), "deve incluir serviço ollama");
assert.ok(dc.includes("api"), "deve incluir serviço api");
assert.ok(dc.includes("11434"), "deve expor porta 11434");
assert.ok(dc.includes("3333"), "deve expor porta 3333");
console.log("✓ Docker Compose gerado com ollama + api");

console.log("\n>>> Todos os testes passaram!");
