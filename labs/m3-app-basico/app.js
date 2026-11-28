import { createHash } from "node:crypto";

// ---------- Cache ----------
const cache = new Map();

function cacheKey(modelo, prompt) {
  return createHash("sha256").update(`${modelo}:${prompt}`).digest("hex").slice(0, 16);
}

function cacheGet(chave) {
  return cache.get(chave);
}

function cacheSet(chave, valor) {
  cache.set(chave, valor);
}

// ---------- Fila (concorrência 1) ----------
const fila = [];
let processando = false;

function enfileirar(tarefa) {
  return new Promise((resolve, reject) => {
    fila.push({ tarefa, resolve, reject });
    processar();
  });
}

async function processar() {
  if (processando || fila.length === 0) return;
  processando = true;
  const { tarefa, resolve, reject } = fila.shift();
  try {
    const resultado = await tarefa();
    resolve(resultado);
  } catch (erro) {
    reject(erro);
  } finally {
    processando = false;
    processar();
  }
}

// ---------- Chamada ao Ollama (simulada) ----------
function chamarOllama(modelo, prompt) {
  // Simulação: resposta fixa com tempo variável
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Resposta simulada do ${modelo} para: "${prompt.slice(0, 30)}..."`);
    }, 50);
  });
}

// ---------- Observabilidade ----------
const logs = [];

function registrar(evento, dados) {
  const entrada = { ts: Date.now(), evento, ...dados };
  logs.push(entrada);
  console.log(`[${new Date(entrada.ts).toISOString()}] ${evento}`, JSON.stringify(dados));
}

async function gerarResposta(modelo, prompt) {
  const chave = cacheKey(modelo, prompt);
  const cacheado = cacheGet(chave);
  if (cacheado) {
    registrar("cache_hit", { chave, modelo });
    return cacheado;
  }

  registrar("requisicao_iniciada", { modelo, prompt: prompt.slice(0, 40) });
  const inicio = Date.now();

  const resposta = await enfileirar(() => chamarOllama(modelo, prompt));

  const duracao = Date.now() - inicio;
  registrar("requisicao_concluida", { modelo, duracaoMs: duracao });

  cacheSet(chave, resposta);
  return resposta;
}

function main() {
  console.log("========================================");
  console.log("  IA Local - App básico (M3)");
  console.log("========================================");
  console.log("");

  (async () => {
    const modelo = process.env.MODELO || "llama3.2:3b";
    const prompt = "Explique o que é streaming de IA em uma frase";

    const r1 = await gerarResposta(modelo, prompt);
    console.log("Resposta 1:", r1);

    const r2 = await gerarResposta(modelo, prompt); // cache hit
    console.log("Resposta 2 (cache):", r2);

    console.log("");
    console.log("Logs de observabilidade:");
    for (const l of logs) {
      console.log(" -", l.evento, l.duracaoMs ? `${l.duracaoMs}ms` : "");
    }
    console.log("");
    console.log("Total de chamadas ao modelo:", logs.filter((l) => l.evento === "requisicao_concluida").length);
    console.log("Cache hits:", logs.filter((l) => l.evento === "cache_hit").length);
  })();
}

main();

export { cacheKey, cacheGet, cacheSet, enfileirar, gerarResposta, registrar, logs };
