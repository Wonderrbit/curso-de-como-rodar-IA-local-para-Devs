import { randomUUID } from "node:crypto";

export function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function textoObrigatorio(valor, campo) {
  const texto = String(valor ?? "").trim();
  if (!texto) throw new Error(`${campo} é obrigatório.`);
  return texto;
}

function normalizarTags(tags) {
  const valores = Array.isArray(tags) ? tags : String(tags ?? "").split(",");
  const vistas = new Set();
  const resultado = [];

  for (const valor of valores) {
    const tag = String(valor ?? "").trim();
    const chave = normalizar(tag);
    if (chave && !vistas.has(chave)) {
      vistas.add(chave);
      resultado.push(tag);
    }
  }

  return resultado;
}

function garantirLista(notas) {
  if (!Array.isArray(notas)) throw new TypeError("Notas deve ser uma lista.");
}

export function criarNota(dados = {}, opcoes = {}) {
  const data = opcoes.agora ?? new Date();
  const dataValida = data instanceof Date && !Number.isNaN(data.getTime());
  if (!dataValida) throw new Error("Data de criação inválida.");

  const criadoEm = data.toISOString();
  return {
    id: opcoes.id ?? randomUUID(),
    titulo: textoObrigatorio(dados.titulo, "Título"),
    conteudo: textoObrigatorio(dados.conteudo, "Conteúdo"),
    tags: normalizarTags(dados.tags),
    favorito: false,
    criadoEm,
    atualizadoEm: criadoEm,
  };
}

export function buscarNotas(notas, termo = "") {
  garantirLista(notas);
  const consulta = normalizar(termo);
  if (!consulta) return [...notas];

  return notas.filter((nota) => {
    const conteudoPesquisavel = [nota.titulo, nota.conteudo, ...(nota.tags ?? [])].join(" ");
    return normalizar(conteudoPesquisavel).includes(consulta);
  });
}

export function alternarFavorito(notas, id) {
  garantirLista(notas);
  let encontrada = false;
  const resultado = notas.map((nota) => {
    if (nota.id !== id) return nota;
    encontrada = true;
    return { ...nota, favorito: !nota.favorito, atualizadoEm: new Date().toISOString() };
  });

  if (!encontrada) throw new Error("Nota não encontrada.");
  return resultado;
}

export function excluirNota(notas, id) {
  garantirLista(notas);
  return notas.filter((nota) => nota.id !== id);
}

export function serializarNotas(notas) {
  garantirLista(notas);
  return JSON.stringify(notas, null, 2);
}

export function lerNotasSerializadas(json) {
  let dados;
  try {
    dados = JSON.parse(json);
  } catch {
    throw new Error("Backup inválido: o conteúdo não é JSON.");
  }

  garantirLista(dados);
  return dados.map((nota, indice) => {
    if (!nota || typeof nota !== "object" || Array.isArray(nota)) {
      throw new Error(`Backup inválido: nota ${indice + 1} não é um objeto.`);
    }

    const id = textoObrigatorio(nota.id, `ID da nota ${indice + 1}`);
    const titulo = textoObrigatorio(nota.titulo, `Título da nota ${indice + 1}`);
    const conteudo = textoObrigatorio(nota.conteudo, `Conteúdo da nota ${indice + 1}`);
    const data = new Date(nota.criadoEm);
    if (Number.isNaN(data.getTime())) throw new Error(`Backup inválido: data da nota ${indice + 1}.`);

    return {
      id,
      titulo,
      conteudo,
      tags: normalizarTags(nota.tags),
      favorito: nota.favorito === true,
      criadoEm: data.toISOString(),
      atualizadoEm: nota.atualizadoEm ?? data.toISOString(),
    };
  });
}
