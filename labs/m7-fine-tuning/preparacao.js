import * as fs from "node:fs";
import * as path from "node:path";

// ---------- Dataset de instruções (JSONL) ----------
const EXEMPLOS = [
  {
    instrucao: "Explique o que é IA local em uma frase.",
    resposta: "IA local é rodar modelos de inteligência artificial no seu próprio computador, sem enviar dados para a nuvem.",
  },
  {
    instrucao: "Qual modelo recomenda para programação?",
    resposta: "Recomendo deepseek-coder:6.7b ou qwen2.5-coder:7b com quantização Q4_K_M.",
  },
  {
    instrucao: "Como faço para baixar um modelo no Ollama?",
    resposta: "Use o comando 'ollama pull <nome-do-modelo>', por exemplo: ollama pull llama3.1:8b.",
  },
  {
    instrucao: "O que é quantização Q4?",
    resposta: "Q4 é uma quantização de 4 bits que reduz o tamanho do modelo em cerca de 75% com pequena perda de qualidade.",
  },
  {
    instrucao: "Quando NÃO devo fazer fine-tuning?",
    resposta: "Não faça fine-tuning se você só precisa de um formato de saída (use Zod) ou conhecimento factual (use RAG).",
  },
];

function gerarDatasetJSONL() {
  const linhas = EXEMPLOS.map((ex) => JSON.stringify(ex)).join("\n");
  return linhas + "\n";
}

// ---------- Modelfile ----------
function gerarModelfile(nomeModelo, modeloBase = "llama3.1:8b") {
  return `FROM ${modeloBase}
PARAMETER temperature 0.7
PARAMETER top_p 0.9
PARAMETER num_ctx 4096
SYSTEM \"\"\"Você é um assistente especializado em IA local para desenvolvedores. Responda em português, de forma direta e prática, sempre que possível com comandos copiáveis e que funcionem.\"\"\"
`;
}

function main() {
  const saidaDataset = process.env.DATASET_SAIDA || "./dataset.jsonl";
  const saidaModelfile = process.env.MODELFILE_SAIDA || "./Modelfile";

  const dataset = gerarDatasetJSONL();
  fs.writeFileSync(saidaDataset, dataset, "utf-8");

  const modelfile = gerarModelfile("meu-modelo-local");
  fs.writeFileSync(saidaModelfile, modelfile, "utf-8");

  console.log("========================================");
  console.log("  IA Local - Fine-tuning prep (M7)");
  console.log("========================================");
  console.log("");
  console.log("Dataset gerado:", saidaDataset, "(", EXEMPLOS.length, "exemplos)");
  console.log("Modelfile gerado:", saidaModelfile);
  console.log("");
  console.log("Próximos passos:");
  console.log(" 1. Treine com LoRA/QLoRA (GPU ou Colab)");
  console.log(" 2. Exporte o modelo treinado para GGUF");
  console.log(" 3. Crie o modelo no Ollama:");
  console.log("     ollama create meu-modelo -f Modelfile");
  console.log(" 4. Rode:");
  console.log("     ollama run meu-modelo");
  console.log("");
}

main();

export { gerarDatasetJSONL, gerarModelfile, EXEMPLOS };
