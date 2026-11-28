import * as os from "os";

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function detectarVRAM() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const cpus = os.cpus();
  return {
    totalMemGB: (totalMem / (1024 ** 3)).toFixed(1),
    freeMemGB: (freeMem / (1024 ** 3)).toFixed(1),
    cpuCount: cpus.length,
    cpuModel: cpus[0] ? cpus[0].model : "desconhecido",
    plataforma: process.platform,
  };
}

function recomendarModelo(hardware) {
  const ram = parseFloat(hardware.totalMemGB);

  if (ram >= 48) {
    return {
      modelo: "llama3.1:70b (ou qwen2.5:72b)",
      quantizacao: "Q4_K_M",
      motivo: "VRAM/RAM suficiente para modelo grande de 70B",
    };
  }
  if (ram >= 24) {
    return {
      modelo: "llama3.1:8b (ou qwen2.5:7b / deepseek-coder:6.7b)",
      quantizacao: "Q4_K_M",
      motivo: "Bom equilíbrio entre qualidade e consumo para desenvolvimento",
    };
  }
  if (ram >= 16) {
    return {
      modelo: "llama3.2:3b (ou qwen2.5:3b / phi3.5:3.8b)",
      quantizacao: "Q4_K_M",
      motivo: "Modelo leve e capaz, roda bem em máquinas com 16 GB de RAM",
    };
  }
  if (ram >= 8) {
    return {
      modelo: "llama3.2:1b (ou tinyllama:1.1b)",
      quantizacao: "Q4_K_M",
      motivo: "Modelo muito leve para máquinas com 8 GB de RAM",
    };
  }
  return {
    modelo: "tinyllama:1.1b",
    quantizacao: "Q4_K_M",
    motivo: "Máquina com pouca RAM; use apenas o modelo menor disponível",
  };
}

function main() {
  const hw = detectarVRAM();
  const rec = recomendarModelo(hw);

  console.log("========================================");
  console.log("  IA Local para Devs - check-hardware");
  console.log("========================================");
  console.log("");
  console.log("Plataforma:", hw.plataforma);
  console.log("CPU:", hw.cpuModel);
  console.log("Núcleos de CPU:", hw.cpuCount);
  console.log("RAM total:", hw.totalMemGB, "GB");
  console.log("RAM livre:", hw.freeMemGB, "GB");
  console.log("");
  console.log("----------------------------------------");
  console.log("  MODELO RECOMENDADO");
  console.log("----------------------------------------");
  console.log("Modelo:", rec.modelo);
  console.log("Quantização:", rec.quantizacao);
  console.log("Motivo:", rec.motivo);
  console.log("");
  console.log("Próximo passo (M2):");
  console.log("  ollama pull " + rec.modelo.split(" ")[0]);
  console.log("");
}

main();

export { detectarVRAM, recomendarModelo, formatBytes };
