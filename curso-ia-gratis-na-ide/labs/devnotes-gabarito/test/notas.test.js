import test from "node:test";
import assert from "node:assert/strict";
import {
  alternarFavorito,
  buscarNotas,
  criarNota,
  excluirNota,
  lerNotasSerializadas,
  normalizar,
  serializarNotas,
} from "../src/notas.js";

const opcoes = { id: "nota-1", agora: new Date("2026-01-02T03:04:05.000Z") };

function exemplo() {
  return criarNota(
    { titulo: "Ação e coração", conteudo: "Não confundir versão", tags: "JavaScript, estudo, javascript" },
    opcoes,
  );
}

test("normalizar remove acentos, maiúsculas e espaços externos", () => {
  assert.equal(normalizar("  CorAção NÃO  "), "coracao nao");
});

test("criarNota valida título e conteúdo", () => {
  assert.throws(() => criarNota({ titulo: " ", conteudo: "ok" }), /Título/);
  assert.throws(() => criarNota({ titulo: "ok", conteudo: " " }), /Conteúdo/);
});

test("criarNota gera contrato completo e remove tags duplicadas", () => {
  const nota = exemplo();
  assert.equal(nota.id, "nota-1");
  assert.equal(nota.titulo, "Ação e coração");
  assert.deepEqual(nota.tags, ["JavaScript", "estudo"]);
  assert.equal(nota.favorito, false);
  assert.equal(nota.criadoEm, "2026-01-02T03:04:05.000Z");
  assert.equal(nota.atualizadoEm, nota.criadoEm);
});

test("buscarNotas encontra título e conteúdo sem diferenciar acentos", () => {
  const notas = [exemplo()];
  assert.equal(buscarNotas(notas, "acao").length, 1);
  assert.equal(buscarNotas(notas, "CORAÇÃO").length, 1);
  assert.equal(buscarNotas(notas, "confundir").length, 1);
  assert.equal(buscarNotas(notas, "python").length, 0);
});

test("buscarNotas encontra tag e devolve cópia quando o termo é vazio", () => {
  const notas = [exemplo()];
  assert.equal(buscarNotas(notas, "ESTUDO").length, 1);
  const resultado = buscarNotas(notas, "");
  assert.deepEqual(resultado, notas);
  assert.notEqual(resultado, notas);
});

test("alternarFavorito não muta a lista original", () => {
  const notas = [exemplo()];
  const resultado = alternarFavorito(notas, "nota-1");
  assert.equal(notas[0].favorito, false);
  assert.equal(resultado[0].favorito, true);
  assert.notEqual(resultado, notas);
});

test("alternarFavorito informa ID inexistente", () => {
  assert.throws(() => alternarFavorito([exemplo()], "outra"), /não encontrada/);
});

test("excluirNota remove somente o ID informado", () => {
  const notas = [exemplo(), criarNota({ titulo: "Outra", conteudo: "Nota" }, { ...opcoes, id: "nota-2" })];
  const resultado = excluirNota(notas, "nota-1");
  assert.deepEqual(resultado.map((nota) => nota.id), ["nota-2"]);
  assert.equal(notas.length, 2);
});

test("serializarNotas e lerNotasSerializadas preservam os dados essenciais", () => {
  const original = [exemplo()];
  const restaurada = lerNotasSerializadas(serializarNotas(original));
  assert.deepEqual(restaurada, original);
});

test("lerNotasSerializadas rejeita JSON quebrado ou formato errado", () => {
  assert.throws(() => lerNotasSerializadas("{"), /não é JSON/);
  assert.throws(() => lerNotasSerializadas("{}"), /lista/);
  assert.throws(() => lerNotasSerializadas('[{"titulo":"sem resto"}]'), /ID/);
});

test("funções de lista rejeitam valores que não são listas", () => {
  assert.throws(() => buscarNotas(null, "x"), /lista/);
  assert.throws(() => excluirNota("x", "id"), /lista/);
  assert.throws(() => serializarNotas(null), /lista/);
});

test("criarNota rejeita data inválida", () => {
  assert.throws(
    () => criarNota({ titulo: "Teste", conteudo: "Conteúdo" }, { agora: new Date("inválida") }),
    /Data de criação inválida/,
  );
});
