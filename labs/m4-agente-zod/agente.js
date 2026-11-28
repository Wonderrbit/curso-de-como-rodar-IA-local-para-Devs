import { z } from "zod";

// ---------- Schema de saída estruturada ----------
const RespostaSchema = z.object({
  pensamento: z.string().describe("O raciocínio do agente"),
  resposta: z.string().describe("A resposta final para o usuário"),
  acao: z.enum(["nenhuma", "consultar_banco", "enviar_email"]).optional(),
});

// ---------- Allowlist de tools ----------
const TOOLS_PERMITIDAS = new Set(["consultar_banco"]);
const ACTIONS_DESTRUTIVAS = new Set(["enviar_email"]);

// ---------- Simulação de chamada ao modelo ----------
function chamarModelo(modelo, mensagens) {
  // Simulação: devolve JSON válido ou invalido alternadamente
  chamarModelo.chamadas = (chamarModelo.chamadas || 0) + 1;
  const ultima = mensagens[mensagens.length - 1];
  const conteudo = String(ultima?.content ?? "");

  if (conteudo.includes("corrija")) {
    // Segunda tentativa: JSON válido
    return JSON.stringify({
      pensamento: "Vou corrigir o formato e responder corretamente.",
      resposta: "A resposta correta é: 42.",
      acao: "nenhuma",
    });
  }

  // Primeira tentativa: JSON intencionalmente inválido para demonstrar retry
  return '{ "pensamento": "vou responder", "resposta": "42", "acao": "nenhuma" }';
}

// ---------- Validação com retry ----------
async function gerarComValidacao(modelo, prompt, maxTentativas = 3) {
  let ultimoErro = null;
  for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
    const bruto = chamarModelo(modelo, [{ role: "user", content: prompt }]);
    try {
      const parseado = JSON.parse(bruto);
      const validado = RespostaSchema.parse(parseado);
      return { valido: validado, bruto, tentativas };
    } catch (erro) {
      ultimoErro = erro;
      // Devolve o erro ao modelo para correção
      const erroMsg = erro instanceof z.ZodError ? erro.errors.map((e) => e.message).join(", ") : String(erro);
      // Na próxima iteração, o prompt incluirá o erro para o modelo corrigir
      // (simulado: chamarModelo detecta "corrija")
    }
  }
  throw new Error(`Falha após ${maxTentativas} tentativas. Último erro: ${ultimoErro.message}`);
}

// ---------- Loop de agente com limites ----------
async function executarAgente(modelo, pergunta, { maxPassos = 10, orcamentoTokens = 2000 } = {}) {
  const passos = [];
  let tokensUsados = 0;
  let passo = 0;

  while (passo < maxPassos) {
    passo++;
    const prompt = `${pergunta}\nPasso ${passo}/${maxPassos}\nResponda em JSON válido.`;
    const inicio = Date.now();

    const resultado = await gerarComValidacao(modelo, prompt);

    const tokensPasso = Math.ceil(prompt.length / 4) + Math.ceil(resultado.valido.resposta.length / 4);
    tokensUsados += tokensPasso;

    passos.push({
      passo,
      resposta: resultado.valido.resposta,
      tentativas: resultado.tentativas,
      tokens: tokensPasso,
    });

    if (resultado.valido.acao === "nenhuma") {
      return {
        respostaFinal: resultado.valido.resposta,
        passos,
        tokensUsados,
        passosExecutados: passo,
        sucesso: true,
      };
    }

    // Verifica allowlist
    if (resultado.valido.acao && !TOOLS_PERMITIDAS.has(resultado.valido.acao)) {
      throw new Error(`Ação não permitida: ${resultado.valido.acao}. Allowlist: ${[...TOOLS_PERMITIDAS].join(", ")}`);
    }

    // Confirmação humana para ações destrutivas
    if (resultado.valido.acao && ACTIONS_DESTRUTIVAS.has(resultado.valido.acao)) {
      throw new Error(`Ação destrutiva requer confirmação humana: ${resultado.valido.acao}`);
    }

    if (tokensUsados >= orcamentoTokens) {
      throw new Error(`Orçamento de tokens esgotado: ${tokensUsados}/${orcamentoTokens}`);
    }
  }

  throw new Error(`Máximo de passos atingido: ${maxPassos}`);
}

function main() {
  console.log("========================================");
  console.log("  IA Local - Agente com Zod (M4)");
  console.log("========================================");
  console.log("");

  (async () => {
    const modelo = process.env.MODELO || "llama3.1:8b";
    const pergunta = "Qual é a resposta para a pergunta definitiva?";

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
  })();
}

main();

export { RespostaSchema, gerarComValidacao, executarAgente, TOOLS_PERMITIDAS, ACTIONS_DESTRUTIVAS };
