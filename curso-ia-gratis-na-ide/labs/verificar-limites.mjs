#!/usr/bin/env node
import process from "node:process";

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
if (!apiKey) {
  console.error("Defina OPENROUTER_API_KEY no terminal atual. O valor nunca será exibido.");
  process.exit(1);
}

try {
  const resposta = await fetch("https://openrouter.ai/api/v1/key", {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  const texto = await resposta.text();
  let payload;
  try {
    payload = JSON.parse(texto);
  } catch {
    throw new Error(`Resposta não JSON (HTTP ${resposta.status}).`);
  }
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}: ${payload.error?.message || "falha na consulta"}`);

  const dados = payload.data;
  if (!dados) throw new Error("A resposta não contém data.");

  const seguro = {
    is_free_tier: dados.is_free_tier,
    limit: dados.limit,
    limit_reset: dados.limit_reset,
    limit_remaining: dados.limit_remaining,
    usage: dados.usage,
    usage_daily: dados.usage_daily,
    effective_budget: dados.effective_budget ?? null,
    free_model_daily_requests: dados.free_model_daily_requests ?? null,
  };

  console.log("USO E LIMITES — credencial omitida");
  console.log(JSON.stringify(seguro, null, 2));
  console.log("\nOs campos disponíveis dependem da política e do estado da conta.");
  console.log("Não compartilhe este resumo se ele contiver informações que você considera sensíveis.");
} catch (erro) {
  console.error(`Não foi possível consultar os limites: ${erro.message}`);
  process.exitCode = 1;
}
