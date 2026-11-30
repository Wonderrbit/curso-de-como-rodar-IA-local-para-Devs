import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const raiz = join(import.meta.dirname, "..", "course");
const saida = join(import.meta.dirname, "..", "site", "public", "conteudo.js");

function escapar(texto) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function markdownParaHtml(md) {
  const linhas = md.split(/\r?\n/);
  const html = [];
  let emCodigo = false;
  let lista = false;
  let tabela = false;
  let i = 0;

  function fecharLista() {
    if (lista) {
      html.push("</ul>");
      lista = false;
    }
  }

  while (i < linhas.length) {
    const linha = linhas[i];

    if (linha.startsWith("```")) {
      if (emCodigo) {
        html.push("</code></pre>");
        emCodigo = false;
      } else {
        fecharLista();
        html.push("<pre class='codigo'><code>");
        emCodigo = true;
      }
      i++;
      continue;
    }

    if (emCodigo) {
      html.push(escapar(linha) + "\n");
      i++;
      continue;
    }

    if (/^\|(.+)\|$/.test(linha.trim())) {
      const celulas = linha
        .trim()
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (celulas.every((c) => /^:?-+:?$/.test(c))) {
        i++;
        continue;
      }
      if (!tabela) {
        fecharLista();
        html.push("<table><thead><tr>");
        html.push(celulas.map((c) => "<th>" + escapar(c) + "</th>").join(""));
        html.push("</tr></thead><tbody>");
        tabela = true;
      } else {
        html.push("<tr>");
        html.push(celulas.map((c) => "<td>" + escapar(c) + "</td>").join(""));
        html.push("</tr>");
      }
      i++;
      continue;
    } else if (tabela) {
      html.push("</tbody></table>");
      tabela = false;
    }

    const titulo = linha.match(/^(#{1,3})\s+(.+)$/);
    if (titulo) {
      fecharLista();
      const nivel = titulo[1].length;
      html.push(`<h${nivel}>${escapar(titulo[2])}</h${nivel}>`);
      i++;
      continue;
    }

    const item = linha.match(/^[-*]\s+(.+)$/);
    if (item) {
      if (!lista) {
        html.push("<ul>");
        lista = true;
      }
      html.push("<li>" + escapar(item[1]) + "</li>");
      i++;
      continue;
    }

    const checklist = linha.match(/^-\s+\[[ xX]\]\s+(.+)$/);
    if (checklist) {
      if (!lista) {
        html.push("<ul class='checklist'>");
        lista = true;
      }
      html.push("<li>✔ " + escapar(checklist[1]) + "</li>");
      i++;
      continue;
    }

    fecharLista();

    if (linha.trim() === "") {
      i++;
      continue;
    }

    let texto = linha;
    texto = texto.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, nome, url) => {
      return `<a href="${escapar(url)}" target="_blank" rel="noopener">${escapar(nome)}</a>`;
    });
    texto = texto.replace(/`([^`]+)`/g, (_, codigo) => `<code>${escapar(codigo)}</code>`);
    texto = texto.replace(/\*\*([^*]+)\*\*/g, (_, forte) => `<strong>${escapar(forte)}</strong>`);

    html.push("<p>" + texto + "</p>");
    i++;
  }

  fecharLista();
  if (tabela) html.push("</tbody></table>");
  if (emCodigo) html.push("</code></pre>");

  return html.join("\n");
}

const titulos = {
  m0: "Mapa do território",
  m1: "Hardware e escolha de modelo",
  m2: "Instalar e rodar (Ollama + llama.cpp)",
  m3: "Arquitetura de app com IA local",
  m4: "Saída estruturada e autonomia com Zod",
  m5: "MCP: servidor com TypeScript + Zod",
  m6: "RAG com chunks atômicos + contextual retrieval",
  m7: "Fine-tuning: LoRA/QLoRA, GGUF, Ollama",
  m8: "Segurança e qualidade",
  m9: "Produção: Docker, monitoramento",
  m10: "Projeto final: assistente 100% offline",
};

const modulos = {};
for (const [id, titulo] of Object.entries(titulos)) {
  const caminho = join(raiz, id, "README.md");
  const md = readFileSync(caminho, "utf8");
  modulos[id] = { titulo, html: markdownParaHtml(md) };
}

const conteudo =
  "// Conteudo dos modulos gerado automaticamente a partir de course/*/README.md\n" +
  "// Para atualizar: node scripts/gerar-conteudo.mjs\n" +
  "window.CONTEUDO = " +
  JSON.stringify(modulos) +
  ";\n";

writeFileSync(saida, conteudo);
console.log("Gerado " + saida + " com " + Object.keys(modulos).length + " modulos.");
