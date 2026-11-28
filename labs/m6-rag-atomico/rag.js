import * as fs from "node:fs";
import * as path from "node:path";

// ---------- Dataset de exemplo ----------
const DOCUMENTOS = [
  {
    id: "doc1",
    titulo: "Ollama - Instalação",
    texto: "O Ollama é uma ferramenta para rodar modelos de IA localmente. Instale em https://ollama.com/download e use 'ollama pull' para baixar modelos.",
  },
  {
    id: "doc2",
    titulo: "Quantização Q4",
    texto: "A quantização Q4_K_M reduz o tamanho do modelo em cerca de 75% com pequena perda de qualidade. Recomendada para desenvolvimento geral.",
  },
  {
    id: "doc3",
    titulo: "RAG híbrido",
    texto: "Busca híbrida combina vetorial (semântica) com BM25 (palavras-chave) para recuperar chunks mais relevantes antes de gerar a resposta.",
  },
  {
    id: "doc4",
    titulo: "MCP servers",
    texto: "Servidores MCP expõem tools padronizadas que modelos de IA podem chamar, como ler arquivos ou consultar bancos SQLite.",
  },
  {
    id: "doc5",
    titulo: "Privacidade IA local",
    texto: "Rodar IA localmente mantém os dados na sua máquina, sem enviar para nuvens de terceiros, atendendo requisitos de privacidade e LGPD.",
  },
];

// ---------- Chunking atômico ----------
function chunkar(texto, tamanhoMax = 120) {
  const palavras = texto.split(/\s+/);
  const chunks = [];
  let atual = [];
  for (const p of palavras) {
    atual.push(p);
    if (atual.join(" ").length >= tamanhoMax) {
      chunks.push(atual.join(" "));
      atual = [];
    }
  }
  if (atual.length) chunks.push(atual.join(" "));
  return chunks;
}

// ---------- Embedding simulado (vetor simples baseado em hash de palavras) ----------
function embeddingSimples(texto) {
  const palavras = texto.toLowerCase().split(/\s+/);
  const vetor = new Array(8).fill(0);
  for (const p of palavras) {
    const h = hashSimples(p) % 8;
    vetor[h] += 1;
  }
  const norma = Math.sqrt(vetor.reduce((s, v) => s + v * v, 0));
  return norma ? vetor.map((v) => v / norma) : vetor;
}

function hashSimples(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

function similaridadeCoseno(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

// ---------- BM25 simplificado ----------
function bm25Score(query, docTexto) {
  const qPalavras = query.toLowerCase().split(/\s+/);
  const dPalavras = docTexto.toLowerCase().split(/\s+/);
  let score = 0;
  for (const qp of qPalavras) {
    const tf = dPalavras.filter((w) => w === qp).length;
    if (tf > 0) score += tf / (tf + 1);
  }
  return score;
}

// ---------- Index ----------
const chunks = [];
for (const doc of DOCUMENTOS) {
  const pedaços = chunkar(doc.texto);
  for (let i = 0; i < pedaços.length; i++) {
    chunks.push({
      id: `${doc.id}-c${i}`,
      documentoId: doc.id,
      documentoTitulo: doc.titulo,
      texto: pedaços[i],
      posicao: i,
      vetor: embeddingSimples(pedaços[i]),
    });
  }
}

function buscar(query, k = 3) {
  const qVetor = embeddingSimples(query);
  const resultados = chunks.map((c) => ({
    ...c,
    scoreVetorial: similaridadeCoseno(qVetor, c.vetor),
    scoreBM25: bm25Score(query, c.texto),
  }));
  // Reranking simples: média ponderada
  resultados.sort((a, b) => (b.scoreVetorial * 0.6 + b.scoreBM25 * 0.4) - (a.scoreVetorial * 0.6 + a.scoreBM25 * 0.4));
  return resultados.slice(0, k);
}

// ---------- Avaliação ----------
function recallAtK(relevantes, recuperados, k) {
  const topK = recuperados.slice(0, k).map((r) => r.documentoId);
  const achados = relevantes.filter((id) => topK.includes(id));
  return achados.length / relevantes.length;
}

function fidelidade(resposta, chunksRecuperados) {
  const contexto = chunksRecuperados.map((c) => c.texto).join(" ");
  const palavrasResposta = resposta.toLowerCase().split(/\s+/);
  const suportadas = palavrasResposta.filter((p) => contexto.toLowerCase().includes(p)).length;
  return palavrasResposta.length ? suportadas / palavrasResposta.length : 0;
}

function main() {
  console.log("========================================");
  console.log("  IA Local - RAG atômico (M6)");
  console.log("========================================");
  console.log("");
  console.log("Documentos indexados:", DOCUMENTOS.length);
  console.log("Chunks gerados:", chunks.length);
  console.log("");

  const pergunta = "Como instalar o Ollama?";
  const resultados = buscar(pergunta, 3);
  console.log("Pergunta:", pergunta);
  console.log("");
  console.log("Top", resultados.length, "chunks:");
  for (const r of resultados) {
    console.log(" -", r.documentoTitulo, "(chunk", r.posicao, ") score vetorial:", r.scoreVetorial.toFixed(2), "BM25:", r.scoreBM25.toFixed(2));
    console.log("   ", r.texto.slice(0, 80) + "...");
  }

  const rec = recallAtK(["doc1"], resultados, 3);
  const fid = fidelidade("O Ollama é instalado em https://ollama.com/download", resultados);
  console.log("");
  console.log("recall@3:", rec.toFixed(2));
  console.log("fidelidade:", fid.toFixed(2));
  console.log("");
}

main();

export { chunkar, embeddingSimples, buscar, recallAtK, fidelidade, DOCUMENTOS, chunks };
