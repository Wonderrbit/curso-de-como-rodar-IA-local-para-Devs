import * as os from "os";
import { execFileSync } from "node:child_process";

function detectarVramNvidia() {
  try {
    const saida = execFileSync(
      "nvidia-smi",
      ["--query-gpu=name,memory.total,memory.free", "--format=csv,noheader,nounits"],
      { encoding: "utf8", timeout: 5000 }
    ).trim();
    if (!saida) return null;
    const [nome, totalMB, livreMB] = saida.split(",").map((s) => s.trim());
    return {
      gpu: nome,
      totalGB: (Number(totalMB) / 1024).toFixed(1),
      livreGB: (Number(livreMB) / 1024).toFixed(1),
      fonte: "nvidia-smi",
    };
  } catch {
    return null;
  }
}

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
  const vram = detectarVramNvidia();
  return {
    totalMemGB: (totalMem / (1024 ** 3)).toFixed(1),
    freeMemGB: (freeMem / (1024 ** 3)).toFixed(1),
    cpuCount: cpus.length,
    cpuModel: cpus[0] ? cpus[0].model : "desconhecido",
    plataforma: process.platform,
    vram,
  };
}

function recomendarModelo(hardware) {
  const gb = hardware.vram ? parseFloat(hardware.vram.totalGB) : parseFloat(hardware.totalMemGB);
  const base = hardware.vram ? "VRAM da GPU" : "RAM do sistema";

  if (gb >= 48) {
    return {
      modelo: "llama3.1:70b (ou qwen2.5:72b)",
      quantizacao: "Q4_K_M",
      motivo: `${base} suficiente para modelo grande de 70B`,
    };
  }
  if (gb >= 24) {
    return {
      modelo: "llama3.1:8b (ou qwen2.5:7b / deepseek-coder:6.7b)",
      quantizacao: "Q4_K_M",
      motivo: `Bom equilíbrio entre qualidade e consumo (${base})`,
    };
  }
  if (gb >= 16) {
    return {
      modelo: "llama3.2:3b (ou qwen2.5:3b / phi3.5:3.8b)",
      quantizacao: "Q4_K_M",
      motivo: `Modelo leve e capaz (${base})`,
    };
  }
  if (gb >= 8) {
    return {
      modelo: "llama3.2:1b (ou tinyllama:1.1b)",
      quantizacao: "Q4_K_M",
      motivo: `Modelo muito leve (${base})`,
    };
  }
  return {
    modelo: "tinyllama:1.1b",
    quantizacao: "Q4_K_M",
    motivo: `Pouca memória (${base}); use o menor modelo disponível`,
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
  if (hw.vram) {
    console.log("GPU:", hw.vram.gpu);
    console.log("VRAM total:", hw.vram.totalGB, "GB (via", hw.vram.fonte + ")");
  } else {
    console.log("VRAM: não detectada (sem NVIDIA) — usando RAM como base");
  }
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
