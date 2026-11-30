// Validador de schema embutido (substitui Zod para manter o lab sem dependencias externas)
const z = {
  object(shape) {
    return {
      parse(dados) {
        if (!dados || typeof dados !== "object") throw new Error("Esperado objeto");
        for (const [chave, regra] of Object.entries(shape)) {
          const valor = dados[chave];
          if (valor === undefined) {
            if (chave === "acao") continue;
            throw new Error(`Campo obrigatorio ausente: ${chave}`);
          }
          const erro = regra(valor);
          if (erro) throw new Error(`${chave}: ${erro}`);
        }
        return dados;
      },
    };
  },
  string() {
    return (valor) => (typeof valor === "string" ? null : "deve ser string");
  },
  enum(opcoes) {
    return (valor) => (opcoes.includes(valor) ? null : `deve ser um de ${opcoes.join(", ")}`);
  },
};

// ---------- Schema de saida estruturada ----------
const RespostaSchema = z.object({
  pensamento: z.string(),
  resposta: z.string(),
  acao: z.enum(["nenhuma", "consultar_banco", "enviar_email"]),
});

// ---------- Allowlist de tools ----------
const TOOLS_PERMITIDAS = new Set(["consultar_banco"]);
const ACTIONS_DESTRUTIVAS = new Set(["enviar_email"]);

// ---------- Simulacao de chamada ao modelo ----------
function chamarModelo(modelo, mensagens) {
  chamarModelo.chamadas = (chamarModelo.chamadas || 0) + 1;
  const limite = mensagens.find((m) => m.role === "system");
  const instrucao = limite ? String(limite.content) : "";
  const ultima = mensagens[mensagens.length - 1];
  const conteudo = String(ultima?.content ?? "");

  // Segunda tentativa: o prompt de correcao devolve JSON valido
  if (conteudo.includes("CORRIGA")) {
    return JSON.stringify({
      pensamento: "Vou corrigir o formato e responder corretamente.",
      resposta: "A resposta correta e: 42.",
      acao: "nenhuma",
    });
  }

  // Primeira tentativa: JSON intencionalmente invalido para demonstrar retry
  return '{ "pensamento": "vou responder", resposta: 42 }';
}

// ---------- Validacao com retry (devolve o erro ao modelo) ----------
async function gerarComValidacao(modelo, prompt, opcoes = {}) {
  const maxTentativas =
    typeof opcoes === "number" ? opcoes : (opcoes.maxTentativas ?? 3);
  let ultimoErro = null;
  let promptAtual = prompt;

  for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
    const mensagens = [
      { role: "system", content: "Responda sempre com JSON valido conforme o schema." },
      { role: "user", content: promptAtual },
    ];
    const bruto = chamarModelo(modelo, mensagens);
    try {
      const parseado = JSON.parse(bruto);
      const validado = RespostaSchema.parse(parseado);
      return { valido: validado, bruto, tentativas: tentativa };
    } catch (erro) {
      ultimoErro = erro;
      // Devolve o erro da validacao ao modelo para que ele corrija
      promptAtual = `${prompt}\nCORRIGA: sua saida falhou na validacao (${erro.message}). Devolva o JSON correto.`;
    }
  }
  throw new Error(`Falha apos ${maxTentativas} tentativas. Ultimo erro: ${ultimoErro.message}`);
}

// ---------- Loop de agente com limites ----------
async function executarAgente(modelo, pergunta, { maxPassos = 10, orcamentoTokens = 2000 } = {}) {
  const passos = [];
  let tokensUsados = 0;
  let passo = 0;

  while (passo < maxPassos) {
    passo++;
    const prompt = `${pergunta}\nPasso ${passo}/${maxPassos}\nResponda em JSON valido.`;
    const resultado = await gerarComValidacao(modelo, prompt);

    const tokensPasso = Math.ceil(prompt.length / 4) + Math.ceil(resultado.valido.resposta.length / 4);
    tokensUsados += tokensPasso;

    passos.push({
      passo,
      resposta: resultado.valido.resposta,
      tentativas: resultado.tentativas,
      tokens: tokensPasso,
    });

    if (tokensUsados >= orcamentoTokens) {
      throw new Error(`Orcamento de tokens esgotado: ${tokensUsados}/${orcamentoTokens}`);
    }

    if (resultado.valido.acao === "nenhuma") {
      return {
        respostaFinal: resultado.valido.resposta,
        passos,
        tokensUsados,
        passosExecutados: passo,
        sucesso: true,
      };
    }

    if (resultado.valido.acao && !TOOLS_PERMITIDAS.has(resultado.valido.acao)) {
      throw new Error(`Acao nao permitida: ${resultado.valido.acao}. Allowlist: ${[...TOOLS_PERMITIDAS].join(", ")}`);
    }

    if (resultado.valido.acao && ACTIONS_DESTRUTIVAS.has(resultado.valido.acao)) {
      throw new Error(`Acao destrutiva requer confirmacao humana: ${resultado.valido.acao}`);
    }

  }

  throw new Error(`Maximo de passos atingido: ${maxPassos}`);
}

async function main() {
  console.log("========================================");
  console.log("  IA Local - Agente com Zod (M4)");
  console.log("========================================");
  console.log("");

  const modelo = process.env.MODELO || "llama3.1:8b";
  const pergunta = "Qual e a resposta para a pergunta definitiva?";

  try {
    const resultado = await executarAgente(modelo, pergunta, {
      maxPassos: 10,
      orcamentoTokens: 2000,
    });
    console.log("Resposta final:", resultado.respostaFinal);
    console.log("Passos executados:", resultado.passosExecutados);
    console.log("Tokens usados:", resultado.tokensUsados);
    console.log("Sucesso:", resultado.sucesso);
  } catch (erro) {
    console.error("Erro do agente:", erro.message);
  }
  console.log("");
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"))) {
  await main();
}

export { RespostaSchema, gerarComValidacao, executarAgente, TOOLS_PERMITIDAS, ACTIONS_DESTRUTIVAS };
