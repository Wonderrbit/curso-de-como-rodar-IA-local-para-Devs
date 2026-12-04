#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import process from "node:process";

const comando = process.platform === "win32" ? "opencode.cmd" : "opencode";
const versaoOpenCode = spawnSync(comando, ["--version"], {
  encoding: "utf8",
  shell: false,
  timeout: 5000,
});

const terminal = process.env.TERM_PROGRAM || process.env.TERMINAL_EMULATOR || "não identificado";
const nodePrincipal = Number(process.versions.node.split(".")[0]);
const chavePresente = Boolean(process.env.OPENROUTER_API_KEY?.trim());

console.log("DIAGNÓSTICO — IA GRÁTIS NA IDE");
console.log("=".repeat(36));
console.log(`Sistema: ${process.platform} ${process.arch}`);
console.log(`Node.js: ${process.version} — ${nodePrincipal >= 20 ? "OK para os laboratórios" : "atualize para Node 20+"}`);
console.log(`IDE/terminal: ${terminal}`);

if (versaoOpenCode.error?.code === "ENOENT") {
  console.log("OpenCode: não localizado — será instalado no M2");
} else if (versaoOpenCode.error) {
  console.log(`OpenCode: não foi possível verificar (${versaoOpenCode.error.message})`);
} else if (versaoOpenCode.status === 0) {
  console.log(`OpenCode: ${versaoOpenCode.stdout.trim() || "instalado"}`);
} else {
  console.log(`OpenCode: comando respondeu com código ${versaoOpenCode.status}`);
}

console.log(
  `OpenRouter: ${chavePresente ? "variável de ambiente presente (valor oculto)" : "chave ainda não definida neste terminal — será criada no M1"}`,
);
console.log("\nPRÓXIMOS PASSOS");
console.log("1. Abra somente a pasta de um projeto de estudo na IDE.");
console.log("2. Confirme que o terminal integrado está nessa pasta com pwd.");
console.log("3. Siga o M1 para criar a chave e o M2 para instalar o OpenCode.");
console.log("4. Nunca cole a chave em arquivos, prompts ou capturas de tela.");

if (nodePrincipal < 20) process.exitCode = 1;
