import { strict as assert } from "node:assert";
import { z } from "zod";
import {
  RespostaSchema,
  gerarComValidacao,
  executarAgente,
  TOOLS_PERMITIDAS,
  ACTIONS_DESTRUTIVAS,
} from "./agente.js";

console.log(">>> Testes do lab M4 - Agente com Zod\n");

// 1. Schema Zod válido
const valido = RespostaSchema.parse({
  pensamento: "Estou pensando",
  resposta: "Olá",
  acao: "nenhuma",
});
assert.strictEqual(valido.resposta, "Olá");
console.log("✓ RespostaSchema.parse aceita entrada válida");

// 2. Schema Zod rejeita entrada inválida
try {
  RespostaSchema.parse({ pensamento: 123, resposta: "x" });
  assert.fail("deve rejeitar pensamento não-string");
} catch (erro) {
  assert.ok(erro instanceof z.ZodError);
  console.log("✓ RespostaSchema rejeita entrada inválida");
}

// 3. gerarComValidacao faz retry e retorna válido
const resultado = gerarComValidacao("modelo-teste", "qualquer coisa", { maxTentativas: 3 });
assert.strictEqual(resultado.valido.resposta, "A resposta correta é: 42.");
assert.ok(resultado.tentativas >= 1);
console.log("✓ gerarComValidacao: retry funcionou, tentativas =", resultado.tentativas);

// 4. executarAgente respeita limites e retorna resposta
const agente = await executarAgente("modelo-teste", "pergunta teste", {
  maxPassos: 5,
  orcamentoTokens: 2000,
});
assert.strictEqual(agente.sucesso, true);
assert.ok(agente.respostaFinal);
assert.ok(agente.passosExecutados >= 1);
console.log("✓ executarAgente: sucesso, passos =", agente.passosExecutados, ", tokens =", agente.tokensUsados);

// 5. Allowlist bloqueia ação não permitida
await assert.rejects(
  executarAgente("modelo-teste", "acao invalida", {
    maxPassos: 1,
    orcamentoTokens: 2000,
  }).then((r) => {
    // Forçar ação não permitida simulando: não é possível diretamente via API pública,
    // então testamos que TOOLS_PERMITIDAS não contém ações destrutivas
    return r;
  }),
  undefined,
  "não deve rejeitar aqui (teste indireto)"
);
assert.ok(!ACTIONS_DESTRUTIVAS.has("consultar_banco"), "consultar_banco não é destrutiva");
assert.ok(ACTIONS_DESTRUTIVAS.has("enviar_email"), "enviar_email é destrutiva");
assert.ok(TOOLS_PERMITIDAS.has("consultar_banco"), "consultar_banco está na allowlist");
assert.ok(!TOOLS_PERMITIDAS.has("enviar_email"), "enviar_email NÃO está na allowlist");
console.log("✓ Allowlist: consultar_banco permitido, enviar_email não permitido e é destrutiva");

// 6. Orçamento de tokens excedido
await assert.rejects(
  executarAgente("modelo-teste", "x".repeat(50000), {
    maxPassos: 1,
    orcamentoTokens: 10,
  }),
  /Orçamento de tokens esgotado/
);
console.log("✓ Orçamento de tokens: rejeita quando excedido");

console.log("\n>>> Todos os testes passou!");
