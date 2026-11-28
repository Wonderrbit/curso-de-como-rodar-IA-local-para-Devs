import { randomUUID } from "node:crypto";

type CondicaoSimples = { column: string; op: "eq" | "isNull"; value: unknown };

function extrairCondicoes(condicao: any): CondicaoSimples[] {
  const resultado: CondicaoSimples[] = [];

  function processar(item: any) {
    if (!item || typeof item !== "object") return;
    if (Array.isArray(item)) { item.forEach(processar); return; }

    const chunks = item.queryChunks;
    if (!Array.isArray(chunks)) return;

    let coluna: string | null = null;
    let valor: unknown = undefined;
    let op: "eq" | "isNull" = "eq";

    let i = 0;
    while (i < chunks.length) {
      const ch = chunks[i];

      // Condição aninhada (ex.: dentro de um `and`)
      if (ch && typeof ch === "object" && ch.queryChunks && !ch.name) {
        resultado.push(...extrairCondicoes(ch));
        i++;
        continue;
      }

      // Coluna: objeto com .name e sem queryChunks
      if (ch && typeof ch === "object" && ch.name && !ch.queryChunks) {
        coluna = ch.name;
        let j = i + 1;
        while (j < chunks.length) {
          const ch2 = chunks[j];
          if (typeof ch2 === "string") {
            if (ch2.includes("is null")) op = "isNull";
            j++;
            continue;
          }
          // Valor real: string não vazia / número direto (não objeto SQL)
          if (typeof ch2 === "string" && ch2.trim() !== "" && ch2 !== " = ") {
            valor = ch2;
            break;
          }
          if (typeof ch2 === "number" || typeof ch2 === "boolean") {
            valor = ch2;
            break;
          }
          // Valor parametrizado do drizzle: { brand, value, encoder }
          // Ignora fragmentos SQL como { value: [" = "] }; só pega quem tem .brand
          // ou cujo .value seja escalar direto.
          if (
            ch2 &&
            typeof ch2 === "object" &&
            !ch2.name &&
            !ch2.queryChunks &&
            (ch2.brand !== undefined ||
              typeof ch2.value === "string" ||
              typeof ch2.value === "number")
          ) {
            valor = ch2.value;
            break;
          }
          if (ch2 && typeof ch2 === "object" && ch2.name && !ch2.queryChunks) {
            break; // próxima coluna
          }
          if (ch2 && typeof ch2 === "object" && ch2.queryChunks) {
            resultado.push(...extrairCondicoes(ch2));
            j++;
            continue;
          }
          j++;
        }
        i = j;
        if (coluna) {
          resultado.push({ column: coluna, op, value: op === "isNull" ? null : valor });
        }
        continue;
      }

      i++;
    }
  }

  processar(condicao);
  return resultado;
}

function snakeParaCamel(s: string): string {
  return s.replace(/_([a-z])/g, (_: string, letra: string) => letra.toUpperCase());
}

function match(registro: any, condicao: any): boolean {
  const condicoes = extrairCondicoes(condicao);
  return condicoes.every((c) => {
    const chaveCamel = snakeParaCamel(c.column);
    const valorRegistro = registro[c.column] !== undefined
      ? registro[c.column]
      : registro[chaveCamel];
    if (c.op === "isNull") return valorRegistro == null;
    return valorRegistro === c.value;
  });
}

export { extrairCondicoes, match };

export function makeMockDb() {
  const dadosInternos: Record<string, any[]> = {};
  const tabelas = new Proxy(dadosInternos, {
    get: (alvo, nome) => {
      const key = String(nome);
      if (!alvo[key]) alvo[key] = [];
      return alvo[key];
    },
  });

function garantir(tabela: any) {
  let nome: string;
  if (tabela && typeof tabela === "object") {
    const sym = Object.getOwnPropertySymbols(tabela).find((s) =>
      String(s).includes("drizzle:Name")
    );
    nome = sym ? tabela[sym] : String(tabela);
  } else {
    nome = String(tabela);
  }
  if (!tabelas[nome]) tabelas[nome] = [];
  return nome;
}

  function filtrar(nome: string, condicao: any) {
    return (tabelas[nome] ?? []).filter((registro) => match(registro, condicao));
  }

  return {
    _tabelas: tabelas,
    select: () => ({
      from: (tabela: any) => {
        const nome = garantir(tabela);
        return {
          where: (condicao: any) => ({
            limit: (n: number) => filtrar(nome, condicao).slice(0, n),
          }),
        };
      },
    }),
    insert: (tabela: any) => {
      const nome = garantir(tabela);
      return {
        values: (obj: any) => {
          const id = obj.id ?? randomUUID();
          const registro = { ...obj, id };
          tabelas[nome].push(registro);
          return {
            returning: () => [registro],
          };
        },
      };
    },
    update: (tabela: any) => {
      const nome = garantir(tabela);
      return {
        set: (obj: any) => ({
          where: (condicao: any) => {
            const alvos = filtrar(nome, condicao);
            for (const alvo of alvos) Object.assign(alvo, obj);
            return {};
          },
        }),
      };
    },
  };
}
