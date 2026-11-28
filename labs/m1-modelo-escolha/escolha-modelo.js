import * as os from "os";

const GB = 1024 ** 3;

// Tamanho aproximado de um modelo 7B por quantização (em GB)
const TAMANHOS_7B = {
  "Q4_K_M": 4.4,
  "Q5_K_M": 5.2,
  "Q8_0": 7.1,
};

function vramNecessaria(tamanhoGB) {
  // Modelo + overhead do KV cache (estimativa simples)
  return tamanhoGB + 1.0;
}

function listaQuantizacoes() {
  return Object.entries(TAMANHOS_7B).map(([q, tamanho]) => ({
    quantizacao: q,
    tamanhoGB: tamanho,
    vramGB: vramNecessaria(tamanho).toFixed(1),
  }));
}

function recomendarPorTarefa(tarefa) {
  const tabela = {
    chat: { modelo: "llama3.2:3b", tamanho: "~2 GB", quantizacao: "Q4_K_M" },
    codigo: { modelo: "deepseek-coder:6.7b ou qwen2.5-coder:7b", tamanho: "~4-7 GB", quantizacao: "Q4_K_M" },
    documentos: { modelo: "qwen2.5:7b (contexto 128k)", tamanho: "~7 GB", quantizacao: "Q4_K_M" },
    rag: { modelo: "qualquer com contexto 32k+", tamanho: "varies", quantizacao: "Q4_K_M" },
  };
  return tabela[tarefa] || tabela.chat;
}

function hardware() {
  const totalMem = os.totalmem();
  return {
    totalMemGB: (totalMem / GB).toFixed(1),
    plataforma: process.platform,
  };
}

function main() {
  const hw = hardware();

  console.log("========================================");
  console.log("  IA Local - Escolha de Modelo (M1)");
  console.log("========================================");
  console.log("");
  console.log("Seu hardware:");
  console.log("  RAM total:", hw.totalMemGB, "GB");
  console.log("  Plataforma:", hw.plataforma);
  console.log("");

  console.log("----------------------------------------");
  console.log("  Quantizações para modelo 7B (estimativa)");
  console.log("----------------------------------------");
  console.log("Quantização  Tamanho  VRAM mínima");
  console.log("-----------  --------  ----------");
  for (const q of listaQuantizacoes()) {
    console.log(
      q.quantizacao.padEnd(13),
      q.tamanhoGB.toFixed(1).toString().padStart(6, " ").padEnd(8),
      q.vramGB.padStart(9)
    );
  }
  console.log("");

  console.log("----------------------------------------");
  console.log("  Qual modelo para cada tarefa");
  console.log("----------------------------------------");
  console.log("Tarefa      Modelo recomendado        Tamanho   Quant.");
  console.log("----------- ------------------------- --------  ------");
  for (const tarefa of ["chat", "codigo", "documentos", "rag"]) {
    const r = recomendarPorTarefa(tarefa);
    console.log(
      tarefa.padEnd(11),
      r.modelo.padStart(25),
      r.tamanho.padStart(8),
      r.quantizacao.padStart(6)
    );
  }
  console.log("");

  console.log("Regra de ouro: comece sempre em Q4_K_M.");
  console.log("Só suba para Q5/Q8 se sobrar VRAM e precisar de mais qualidade.");
  console.log("");
}

main();

export { listaQuantizacoes, recomendarPorTarefa, hardware, vramNecessaria };
