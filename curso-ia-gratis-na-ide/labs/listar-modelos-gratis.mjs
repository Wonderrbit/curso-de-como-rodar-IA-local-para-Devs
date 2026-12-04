#!/usr/bin/env node
import process from "node:process";

const argumentos = new Set(process.argv.slice(2));
const somenteTools = argumentos.has("--tools");
const comoJson = argumentos.has("--json");
const indiceLimite = process.argv.indexOf("--limit");
const limite = indiceLimite >= 0 ? Number(process.argv[indiceLimite + 1]) : 30;

if (!Number.isInteger(limite) || limite < 1 || limite > 200) {
  console.error("Use --limit com um número inteiro entre 1 e 200.");
  process.exit(1);
}

function precoZero(modelo) {
  const prompt = Number(modelo.pricing?.prompt);
  const completion = Number(modelo.pricing?.completion);
  return prompt === 0 && completion === 0;
}

function suportaTools(modelo) {
  return Array.isArray(modelo.supported_parameters) && modelo.supported_parameters.includes("tools");
}

function resumir(modelo) {
  return {
    id: modelo.id,
    nome: modelo.name,
    contexto: modelo.context_length ?? null,
    tools: suportaTools(modelo),
    modalidades_entrada: modelo.architecture?.input_modalities ?? [],
    prompt: modelo.pricing?.prompt,
    completion: modelo.pricing?.completion,
  };
}

try {
  const resposta = await fetch("https://openrouter.ai/api/v1/models", {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });

  if (!resposta.ok) throw new Error(`OpenRouter respondeu HTTP ${resposta.status}`);
  const payload = await resposta.json();
  if (!Array.isArray(payload.data)) throw new Error("A resposta não contém data[].");

  const gratuitos = payload.data.filter(
    (modelo) => (modelo.id === "openrouter/free" || modelo.id.endsWith(":free")) && precoZero(modelo),
  );
  const filtrados = somenteTools ? gratuitos.filter(suportaTools) : gratuitos;
  const selecionados = filtrados.slice(0, limite).map(resumir);

  if (comoJson) {
    console.log(JSON.stringify({ total: filtrados.length, exibidos: selecionados.length, modelos: selecionados }, null, 2));
  } else {
    console.log(`Modelos gratuitos encontrados: ${gratuitos.length}`);
    console.log(`Filtro tools=${somenteTools ? "sim" : "não"} · exibindo ${selecionados.length} de ${filtrados.length}`);
    console.log("=".repeat(72));
    for (const modelo of selecionados) {
      console.log(`\n${modelo.id}`);
      console.log(`  Nome: ${modelo.nome}`);
      console.log(`  Contexto: ${modelo.contexto ?? "não informado"} tokens`);
      console.log(`  Tools: ${modelo.tools ? "sim" : "não declarado"}`);
      console.log(`  Entrada: ${modelo.modalidades_entrada.join(", ") || "não informada"}`);
    }
    console.log("\nUse o ID exato. No OpenCode, acrescente o prefixo do provider: openrouter/<ID>.");
    console.log("Ex.: openrouter/openrouter/free para o Free Models Router.");
  }
} catch (erro) {
  console.error(`Não foi possível consultar o catálogo: ${erro.message}`);
  console.error("Verifique sua conexão e tente novamente. Nenhuma chave é necessária para esta listagem.");
  process.exitCode = 1;
}
