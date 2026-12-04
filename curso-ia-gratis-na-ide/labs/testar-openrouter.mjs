#!/usr/bin/env node
import process from "node:process";

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
if (!apiKey) {
  console.error("Defina OPENROUTER_API_KEY no terminal atual. Não cole a chave no script nem no Git.");
  process.exit(1);
}

try {
  const resposta = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      model: "openrouter/free",
      messages: [{ role: "user", content: "Responda somente: conexão gratuita funcionando." }],
    }),
    signal: AbortSignal.timeout(60000),
  });

  const texto = await resposta.text();
  let payload;
  try {
    payload = JSON.parse(texto);
  } catch {
    throw new Error(`Resposta não JSON (HTTP ${resposta.status}): ${texto.slice(0, 300)}`);
  }

  if (!resposta.ok) {
    const mensagem = payload.error?.message || texto.slice(0, 500);
    throw new Error(`HTTP ${resposta.status}: ${mensagem}`);
  }

  const conteudo = payload.choices?.[0]?.message?.content;
  if (!conteudo) throw new Error("A resposta não contém choices[0].message.content.");

  console.log("CONEXÃO APROVADA");
  console.log(`Modelo usado: ${payload.model || "não informado"}`);
  console.log(`Resposta: ${conteudo}`);
  if (payload.usage) {
    console.log(`Tokens: entrada=${payload.usage.prompt_tokens ?? "?"} · saída=${payload.usage.completion_tokens ?? "?"}`);
  }
  console.log("Custo esperado: zero para openrouter/free. Confira Activity em caso de dúvida.");
} catch (erro) {
  console.error(`Falha no teste: ${erro.message}`);
  console.error("Consulte o M1/M7: 401=chave · 402=limite/saldo · 404=modelo · 429=quota/capacidade.");
  process.exitCode = 1;
}
