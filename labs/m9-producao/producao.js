import * as fs from "node:fs";
import * as os from "node:os";

// ---------- Simulação de métricas ----------
const metricas = {
  requisicoes: 0,
  erros: 0,
  totalTokens: 0,
  tempoTotalMs: 0,
};

function registrarRequisicao(tokens, duracaoMs, erro = false) {
  metricas.requisicoes++;
  if (erro) metricas.erros++;
  metricas.totalTokens += tokens;
  metricas.tempoTotalMs += duracaoMs;
}

function obterMetricas() {
  const taxaErro = metricas.requisicoes ? (metricas.erros / metricas.requisicoes) * 100 : 0;
  const mediaTokens = metricas.requisicoes ? metricas.totalTokens / metricas.requisicoes : 0;
  const mediaTempo = metricas.requisicoes ? metricas.tempoTotalMs / metricas.requisicoes : 0;
  return {
    requisicoes: metricas.requisicoes,
    erros: metricas.erros,
    taxaErroPercentual: taxaErro.toFixed(2),
    mediaTokensPorRequisicao: mediaTokens.toFixed(1),
    mediaTempoMs: mediaTempo.toFixed(1),
  };
}

// ---------- Health check ----------
function healthCheck(ollamaDisponivel, apiDisponivel) {
  return {
    status: ollamaDisponivel && apiDisponivel ? "ok" : "degradado",
    ollama: ollamaDisponivel,
    api: apiDisponivel,
    timestamp: new Date().toISOString(),
  };
}

// ---------- Atualização de modelo ----------
function verificarAtualizacao(modeloAtual, modeloDisponivel) {
  return {
    modeloAtual,
    modeloDisponivel,
    precisaAtualizar: modeloAtual !== modeloDisponivel,
    acao: modeloAtual !== modeloDisponivel ? `ollama pull ${modeloDisponivel}` : "nenhuma",
  };
}

// ---------- Docker compose content ----------
function gerarDockerCompose() {
  return `version: "3.9"
services:
  ollama:
    image: ollama/ollama:0.5.7
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    restart: unless-stopped

  api:
    build: ./api
    ports:
      - "3333:3333"
    environment:
      - OLLAMA_HOST=http://ollama:11434
    depends_on:
      - ollama
    restart: unless-stopped

volumes:
  ollama_data:
`;
}

function main() {
  console.log("========================================");
  console.log("  IA Local - Produção (M9)");
  console.log("========================================");
  console.log("");

  // Simula algumas requisições
  registrarRequisicao(150, 120);
  registrarRequisicao(200, 200);
  registrarRequisicao(100, 80, true); // erro
  registrarRequisicao(300, 300);

  const m = obterMetricas();
  console.log("Métricas:");
  console.log(" - Requisições:", m.requisicoes);
  console.log(" - Erros:", m.erros);
  console.log(" - Taxa de erro:", m.taxaErroPercentual, "%");
  console.log(" - Média tokens/req:", m.mediaTokensPorRequisicao);
  console.log(" - Média tempo:", m.mediaTempoMs, "ms");
  console.log("");

  const h = healthCheck(true, true);
  console.log("Health check:", h.status, "(ollama:", h.ollama, ", api:", h.api, ")");
  console.log("");

  const atual = verificarAtualizacao("llama3.1:8b", "llama3.1:8b");
  console.log("Atualização:", atual.precisaAtualizar ? "necessária" : "atualizado", "-", atual.acao);
  console.log("");

  console.log("Docker Compose:");
  console.log(gerarDockerCompose());
}

if (import.meta.main) {
  main();
}

export { registrarRequisicao, obterMetricas, healthCheck, verificarAtualizacao, gerarDockerCompose };
