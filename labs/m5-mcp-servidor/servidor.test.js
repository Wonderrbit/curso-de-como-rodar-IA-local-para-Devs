import { strict as assert } from "node:assert";
import {
  TOOLS,
  listarTools,
  executarTool,
} from "./servidor.js";

console.log(">>> Testes do lab M5 - Servidor MCP\n");

// 1. Listar tools
const tools = listarTools();
assert.ok(tools.length >= 3, "deve ter pelo menos 3 tools");
const nomes = tools.map((t) => t.nome);
assert.ok(nomes.includes("ler_arquivo"), "deve ter ler_arquivo");
assert.ok(nomes.includes("consultar_sqlite"), "deve ter consultar_sqlite");
assert.ok(nomes.includes("requisicao_http"), "deve ter requisicao_http");
console.log("✓ Tools registradas:", nomes.join(", "));

// 2. Executar ler_arquivo
const fs = await import("node:fs/promises");
await fs.writeFile("_m5_teste2.txt", "ola mcp");
const arq = await executarTool("ler_arquivo", { caminho: "_m5_teste2.txt" });
assert.strictEqual(arq.conteudo, "ola mcp");
console.log("✓ ler_arquivo executado:", arq.tamanho, "bytes");

// 3. Executar consultar_sqlite
const sql = await executarTool("consultar_sqlite", { sql: "SELECT * FROM teste" });
assert.ok(sql.total >= 1, "deve retornar pelo menos 1 linha");
console.log("✓ consultar_sqlite:", sql.total, "linha(s)");

// 4. Bloquear SQL não-SELECT
try {
  await executarTool("consultar_sqlite", { sql: "DROP TABLE teste" });
  assert.fail("deve rejeitar SQL não-SELECT");
} catch {
  console.log("✓ consultar_sqlite rejeita SQL não-SELECT");
}

// 5. Bloquear domínio não permitido no HTTP
try {
  await executarTool("requisicao_http", { url: "https://mal.com", metodo: "GET" });
  assert.fail("deve rejeitar domínio não permitido");
} catch {
  console.log("✓ requisicao_http bloqueia domínio não permitido");
}

// 6. Tool inexistente
try {
  await executarTool("tool_inexistente", {});
  assert.fail("deve rejeitar tool inexistente");
} catch {
  console.log("✓ executarTool rejeita tool inexistente");
}

console.log("\n>>> Todos os testes passaram!");
