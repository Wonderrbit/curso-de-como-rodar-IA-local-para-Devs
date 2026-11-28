import { createHash } from "node:crypto";

// Simula a contagem de tokens (aproximação: 1 token ~= 4 caracteres em português)
function contarTexto(texto) {
  return Math.ceil(texto.length / 4);
}

function medirTokensPorSegundo(textoGerado, tempoMs) {
  const tokens = contarTexto(textoGerado);
  const segundos = Math.max(tempoMs, 1) / 1000; // evita divisão por zero
  return {
    tokens,
    tempoSegundos: segundos,
    tokensPorSegundo: (tokens / segundos).toFixed(2),
  };
}

function hashModelo(nome) {
  return createHash("sha256").update(nome).digest("hex").slice(0, 12);
}

function main() {
  const prompt =
    "Escreva um pequeno poema em português sobre programação local com IA.";

  const inicio = Date.now();
  // Simulação da geração (substitua pela chamada real ao Ollama no passo 6 do M2)
  const resposta =
    "No terminal brilha a tela,\nCódigo roda, noite e dia.\nIA local, sem nuvem, sem medo,\nPrivacidade é o segredo.";

  const fim = Date.now();
  const resultado = medirTokensPorSegundo(resposta, fim - inicio);

  console.log("========================================");
  console.log("  IA Local - Benchmark tokens/s (M2)");
  console.log("========================================");
  console.log("");
  console.log("Prompt:", prompt);
  console.log("");
  console.log("Resposta do modelo:");
  console.log(resposta);
  console.log("");
  console.log("----------------------------------------");
  console.log("  Resultado do benchmark");
  console.log("----------------------------------------");
  console.log("Tokens gerados:", resultado.tokens);
  console.log("Tempo (s):", resultado.tempoSegundos);
  console.log("Tokens por segundo:", resultado.tokensPorSegundo);
  console.log("");
  console.log("Nota: este é um benchmark simulado. Para medir com o Ollama real,");
  console.log("use 'ollama run <modelo>' e veja os tokens/s exibidos no final.");
  console.log("");
}

main();

export { contarTexto, medirTokensPorSegundo, hashModelo };
