import { randomBytes, createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const email = process.argv[2];

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Uso: node scripts/gerar-token.mjs <email-do-aluno>");
  process.exit(1);
}

const arquivo = join(import.meta.dirname, "..", "site", "public", "tokens.js");
const emailNormalizado = email.trim().toLowerCase();
const hashEmail = createHash("sha256").update(emailNormalizado).digest("hex");
const token = randomBytes(24).toString("hex");
const hashToken = createHash("sha256").update(token).digest("hex");

let entradas = [];
if (existsSync(arquivo)) {
  const texto = readFileSync(arquivo, "utf8");
  const match = texto.match(/window\.ALUNOS\s*=\s*(\[[\s\S]*\]);/);
  if (match) {
    try {
      entradas = JSON.parse(match[1]);
    } catch {
      entradas = [];
    }
  }
}

if (entradas.some((e) => e.emailHash === hashEmail)) {
  console.error("Este e-mail já possui um token cadastrado.");
  process.exit(1);
}

entradas.push({ emailHash: hashEmail, tokenHash: hashToken });

const conteudo =
  "// Tokens gerados pelo vendedor. Nunca coloque o token em claro aqui.\n" +
  "// Cada aluno so acessa com o e-mail + token enviados por email.\n" +
  "window.ALUNOS = " +
  JSON.stringify(entradas, null, 2) +
  ";\n";

writeFileSync(arquivo, conteudo);

console.log("Token gerado para " + emailNormalizado + ":");
console.log("");
console.log("  " + token);
console.log("");
console.log("Envie este token por e-mail ao aluno (junto com o e-mail cadastrado).");
console.log("Nao compartilhe este arquivo de token com ninguem alem do aluno.");
