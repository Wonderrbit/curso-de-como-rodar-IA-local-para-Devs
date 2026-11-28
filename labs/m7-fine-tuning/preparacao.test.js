import { strict as assert } from "node:assert";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { gerarDatasetJSONL, gerarModelfile, EXEMPLOS } from "./preparacao.js";

console.log(">>> Testes do lab M7 - Fine-tuning prep\n");

// 1. Exemplos tem estrutura correta
assert.ok(EXEMPLOS.length >= 3, "deve ter exemplos");
for (const ex of EXEMPLOS) {
  assert.ok(ex.instrucao, "cada exemplo deve ter instrucao");
  assert.ok(ex.resposta, "cada exemplo deve ter resposta");
}
console.log("✓", EXEMPLOS.length, "exemplos com estrutura válida");

// 2. Dataset JSONL válido
const jsonl = gerarDatasetJSONL();
const linhas = jsonl.trim().split("\n");
assert.strictEqual(linhas.length, EXEMPLOS.length, "uma linha por exemplo");
for (const linha of linhas) {
  const obj = JSON.parse(linha);
  assert.ok(obj.instrucao && obj.resposta, "cada linha JSONL válida");
}
console.log("✓ Dataset JSONL:", linhas.length, "linhas válidas");

// 3. Modelfile gerado
const mf = gerarModelfile("meu-modelo", "llama3.1:8b");
assert.ok(mf.includes("FROM llama3.1:8b"), "Modelfile deve ter FROM");
assert.ok(mf.includes("PARAMETER temperature"), "Modelfile deve ter PARAMETER");
assert.ok(mf.includes("SYSTEM"), "Modelfile deve ter SYSTEM");
console.log("✓ Modelfile gerado com FROM, PARAMETER, SYSTEM");

// 4. Escreve arquivos temporários e valida
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "m7-test-"));
const ds = path.join(dir, "dataset.jsonl");
const mf2 = path.join(dir, "Modelfile");
fs.writeFileSync(ds, jsonl, "utf-8");
fs.writeFileSync(mf2, mf, "utf-8");
assert.ok(fs.existsSync(ds), "dataset deve existir");
assert.ok(fs.existsSync(mf2), "Modelfile deve existir");
fs.rmSync(dir, { recursive: true, force: true });
console.log("✓ Arquivos gravados e lidos corretamente");

console.log("\n>>> Todos os testes passaram!");
