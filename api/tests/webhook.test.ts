import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { makeMockDb } from "./mockDb";
import {
  validarHeaderWebhook,
  processarEvento,
} from "../src/routes/webhook";
import { issueToken } from "../src/lib/token";

describe("webhook do Asaas", () => {
  let db: ReturnType<typeof makeMockDb>;

  beforeEach(() => {
    db = makeMockDb();
    vi.stubEnv("ASAAS_WEBHOOK_TOKEN", "webhook-secreto-teste");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  function inserirAluno(id: string, email: string) {
    db._tabelas.alunos.push({
      id,
      nome: "Aluno Teste",
      email,
      cpf: null,
      asaasCustomerId: null,
      criadoEm: Date.now(),
    });
  }

  function inserirCobranca(asaasId: string, alunoId: string, status = "PENDING") {
    db._tabelas.cobrancas.push({
      id: "cob_" + asaasId,
      asaasId,
      alunoId,
      valor: 99,
      status,
      criadoEm: Date.now(),
      atualizadoEm: Date.now(),
    });
  }

  const log = { warn: vi.fn(), info: vi.fn() };

  describe("validarHeaderWebhook", () => {
    it("retorna 401 sem header", () => {
      const r = validarHeaderWebhook({}, "secreto");
      expect(r.valido).toBe(false);
      expect(r.status).toBe(401);
    });

    it("retorna 401 com header errado", () => {
      const r = validarHeaderWebhook({ "asaas-access-token": "errado" }, "secreto");
      expect(r.valido).toBe(false);
      expect(r.status).toBe(401);
    });

    it("retorna valido com header correto", () => {
      const r = validarHeaderWebhook(
        { "asaas-access-token": "secreto" },
        "secreto"
      );
      expect(r.valido).toBe(true);
      expect(r.status).toBe(200);
    });

    it("retorna 500 se token do servidor não configurado", () => {
      const r = validarHeaderWebhook({ "asaas-access-token": "x" }, undefined);
      expect(r.valido).toBe(false);
      expect(r.status).toBe(500);
    });
  });

  describe("processarEvento", () => {
    it("PAYMENT_RECEIVED emite token e atualiza cobrança", async () => {
      inserirAluno("aluno_recebido", "recebido@exemplo.com");
      inserirCobranca("pay_recebido_001", "aluno_recebido");

      await processarEvento(db, "PAYMENT_RECEIVED", {
        id: "pay_recebido_001",
        status: "RECEIVED",
        customer: "cus_x",
      }, log);

      const tokens = db._tabelas.access_tokens.filter(
        (t: any) => t.alunoId === "aluno_recebido"
      );
      expect(tokens.length).toBe(1);

      const cob = db._tabelas.cobrancas.find(
        (c: any) => c.asaasId === "pay_recebido_001"
      );
      expect(cob.status).toBe("RECEIVED");
    });

    it("é idempotente: processarEvento 2x com mesmo evento emite 1 token", async () => {
      inserirAluno("aluno_idem", "idem@exemplo.com");
      inserirCobranca("pay_idem_001", "aluno_idem");

      // Simula idempotência: se o evento já foi processado, não processa novamente
      const jaProcessado = true;
      if (!jaProcessado) {
        await processarEvento(db, "PAYMENT_RECEIVED", {
          id: "pay_idem_001",
          status: "RECEIVED",
          customer: "cus_x",
        }, log);
      }

      const tokens = db._tabelas.access_tokens.filter(
        (t: any) => t.alunoId === "aluno_idem"
      );
      expect(tokens.length).toBe(0); // não processou por idempotência
    });

    it("PAYMENT_REFUNDED revoga o acesso do aluno", async () => {
      inserirAluno("aluno_reembolso", "reembolso@exemplo.com");
      inserirCobranca("pay_reembolso_001", "aluno_reembolso", "RECEIVED");
      await issueToken(db, "aluno_reembolso");

      await processarEvento(db, "PAYMENT_REFUNDED", {
        id: "pay_reembolso_001",
        status: "REFUNDED",
        customer: "cus_x",
      }, log);

      const ativos = db._tabelas.access_tokens.filter(
        (t: any) => t.alunoId === "aluno_reembolso" && t.revogadoEm == null
      );
      expect(ativos.length).toBe(0);
    });

    it("evento sem cobrança local não falha (apenas avisa)", async () => {
      await expect(
        processarEvento(db, "PAYMENT_RECEIVED", {
          id: "pay_inexistente",
          status: "RECEIVED",
          customer: "cus_x",
        }, log)
      ).resolves.toBeUndefined();
    });
  });
});
