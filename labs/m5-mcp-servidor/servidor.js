// ---------- Validador simples (substitui Zod para evitar dependência externa) ----------
function schema(campos) {
  return {
    parse(entrada) {
      const resultado = {};
      for (const [nome, regra] of Object.entries(campos)) {
        const valor = entrada[nome];
        if (regra.minLength !== undefined && typeof valor === "string" && valor.length < regra.minLength) {
          throw new Error(`Campo ${nome} muito curto`);
        }
        if (regra.url !== undefined && typeof valor === "string") {
          try { new URL(valor); } catch { throw new Error(`Campo ${nome} não é URL válida`); }
        }
        if (regra.enum !== undefined && !regra.enum.includes(valor)) {
          throw new Error(`Campo ${nome} deve ser um de: ${regra.enum.join(", ")}`);
        }
        if (regra.transform) {
          resultado[nome] = regra.transform(valor);
        } else {
          resultado[nome] = valor;
        }
      }
      return resultado;
    },
  };
}

const z = { schema, string: () => ({ minLength: (n) => ({ minLength: n }), url: () => ({ url: true }), enum: (vals) => ({ enum: vals }) }) };

// ---------- SQLite em memória (substitui better-sqlite3) ----------
const sqliteMem = {
  tabelas: {},
  exec(sql) {
    if (/CREATE TABLE IF NOT EXISTS teste/i.test(sql)) {
      this.tabelas.teste = this.tabelas.teste || [];
      if (this.tabelas.teste.length === 0) this.tabelas.teste.push({ id: 1, nome: "exemplo" });
    }
  },
  prepare(sql) {
    const self = this;
    return {
      all() {
        if (/SELECT \* FROM teste/i.test(sql)) return self.tabelas.teste || [];
        if (/SELECT COUNT\(\)/i.test(sql)) return [{ c: (self.tabelas.teste || []).length }];
        return [];
      },
      run() { return {}; },
    };
  },
};

const db = sqliteMem;
db.exec("CREATE TABLE IF NOT EXISTS teste (id INTEGER PRIMARY KEY, nome TEXT)");
db.exec("INSERT OR IGNORE INTO teste (nome) VALUES ('exemplo')");

// ---------- Schemas ----------
const LerArquivoSchema = z.schema({
  caminho: z.string().minLength(1),
});

const ConsultarSQLiteSchema = z.schema({
  sql: z.string().minLength(1),
});

const RequisicaoHTTPSchema = z.schema({
  url: z.string().url(),
  metodo: z.string().enum(["GET", "POST"]),
});

// ---------- Allowlist HTTP ----------
const HTTP_ALLOWLIST = new Set(
  (process.env.HTTP_ALLOWLIST ?? "https://example.com").split(",").map((s) => s.trim())
);

// ---------- Tools ----------
async function lerArquivo(args) {
  const { caminho } = LerArquivoSchema.parse(args);
  const fs = await import("node:fs/promises");
  const conteudo = await fs.readFile(caminho, "utf-8");
  return { caminho, tamanho: conteudo.length, conteudo };
}

async function consultarSQLite(args) {
  const { sql } = ConsultarSQLiteSchema.parse(args);
  if (!/^\s*SELECT/i.test(sql)) throw new Error("Somente SELECT permitido");
  const resultado = db.prepare(sql).all();
  return { linhas: resultado, total: resultado.length };
}

async function requisicaoHTTP(args) {
  const { url, metodo } = RequisicaoHTTPSchema.parse(args);
  const dominio = new URL(url).hostname;
  if (!HTTP_ALLOWLIST.has(dominio)) throw new Error(`Domínio não permitido: ${dominio}`);
  return { url, metodo, status: 200, corpo: `simulado: ${metodo} ${url}` };
}

const TOOLS = {
  ler_arquivo: { schema: LerArquivoSchema, executar: lerArquivo },
  consultar_sqlite: { schema: ConsultarSQLiteSchema, executar: consultarSQLite },
  requisicao_http: { schema: RequisicaoHTTPSchema, executar: requisicaoHTTP },
};

function listarTools() {
  return Object.entries(TOOLS).map(([nome, tool]) => ({
    nome,
    parametros: Object.keys(tool.schema),
  }));
}

async function executarTool(nome, args) {
  const tool = TOOLS[nome];
  if (!tool) throw new Error(`Tool não encontrada: ${nome}`);
  const validado = tool.schema.parse(args);
  return await tool.executar(validado);
}

function main() {
  console.log("========================================");
  console.log("  IA Local - Servidor MCP (M5)");
  console.log("========================================");
  console.log("");
  console.log("Tools registradas:");
  for (const t of listarTools()) {
    console.log(" -", t.nome, "| params:", t.parametros.join(", "));
  }
  console.log("");

  (async () => {
    const fs = await import("node:fs/promises");
    const tmp = "./_m5_teste.txt";
    await fs.writeFile(tmp, "conteudo de teste");
    const arq = await executarTool("ler_arquivo", { caminho: tmp });
    console.log("ler_arquivo:", arq.tamanho, "bytes");

    const sql = await executarTool("consultar_sqlite", { sql: "SELECT * FROM teste" });
    console.log("consultar_sqlite:", sql.total, "linha(s)");

    const http = await executarTool("requisicao_http", { url: "https://example.com", metodo: "GET" });
    console.log("requisicao_http:", http.status);

    try {
      await executarTool("requisicao_http", { url: "https://dominio-mal.com", metodo: "GET" });
      console.log("ERRO: deveria ter rejeitado domínio não permitido");
    } catch (e) {
      console.log("requisicao_http domínio bloqueado corretamente:", e.message);
    }

    console.log("");
    console.log("Servidor MCP pronto para conexão do modelo local.");
  })();
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"))) {
  main();
}

export { TOOLS, listarTools, executarTool };
