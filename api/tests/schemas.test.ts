import { describe, it, expect } from "vitest";
import {
  CheckoutRequestSchema,
  WebhookEventSchema,
  TokenValidateRequestSchema,
  precoDoPlano,
  descricaoDoPlano,
} from "../src/lib/schemas.zod";

describe("schemas Zod", () => {
  describe("CheckoutRequestSchema", () => {
    it("aceita checkout válido plano basico PIX", () => {
      const resultado = CheckoutRequestSchema.safeParse({
        plano: "basico",
        nome: "João Silva",
        email: "joao@exemplo.com",
        billingType: "PIX",
      });
      expect(resultado.success).toBe(true);
    });

    it("aceita checkout válido plano premium cartão", () => {
      const resultado = CheckoutRequestSchema.safeParse({
        plano: "premium",
        nome: "Maria Souza",
        email: "maria@exemplo.com",
        cpf: "12345678900",
        billingType: "CREDIT_CARD",
      });
      expect(resultado.success).toBe(true);
    });

    it("rejeita plano inválido", () => {
      const resultado = CheckoutRequestSchema.safeParse({
        plano: "gratis",
        nome: "João",
        email: "joao@exemplo.com",
      });
      expect(resultado.success).toBe(false);
    });

    it("rejeita nome muito curto", () => {
      const resultado = CheckoutRequestSchema.safeParse({
        plano: "basico",
        nome: "A",
        email: "joao@exemplo.com",
      });
      expect(resultado.success).toBe(false);
    });

    it("rejeita e-mail inválido", () => {
      const resultado = CheckoutRequestSchema.safeParse({
        plano: "basico",
        nome: "João Silva",
        email: "nao-e-mail",
      });
      expect(resultado.success).toBe(false);
    });

    it("aplica billingType padrão PIX quando ausente", () => {
      const resultado = CheckoutRequestSchema.parse({
        plano: "basico",
        nome: "João Silva",
        email: "joao@exemplo.com",
      });
      expect(resultado.billingType).toBe("PIX");
    });
  });

  describe("WebhookEventSchema", () => {
    it("aceita evento PAYMENT_RECEIVED válido", () => {
      const resultado = WebhookEventSchema.safeParse({
        id: "evt_123",
        event: "PAYMENT_RECEIVED",
        payment: {
          id: "pay_456",
          status: "RECEIVED",
          customer: "cus_789",
          value: 99,
          description: "Curso",
        },
      });
      expect(resultado.success).toBe(true);
    });

    it("rejeita evento sem id", () => {
      const resultado = WebhookEventSchema.safeParse({
        event: "PAYMENT_RECEIVED",
        payment: { id: "pay_456", status: "RECEIVED", customer: "cus_789" },
      });
      expect(resultado.success).toBe(false);
    });
  });

  describe("TokenValidateRequestSchema", () => {
    it("aceita token não vazio", () => {
      const resultado = TokenValidateRequestSchema.safeParse({ token: "abc123" });
      expect(resultado.success).toBe(true);
    });

    it("rejeita token vazio", () => {
      const resultado = TokenValidateRequestSchema.safeParse({ token: "" });
      expect(resultado.success).toBe(false);
    });
  });

  describe("precoDoPlano / descricaoDoPlano", () => {
    it("retorna preço correto", () => {
      expect(precoDoPlano("basico")).toBe(99);
      expect(precoDoPlano("premium")).toBe(199);
    });

    it("lança erro para plano desconhecido", () => {
      expect(() => precoDoPlano("qualquer")).toThrow();
    });

    it("retorna descrição", () => {
      expect(descricaoDoPlano("basico")).toContain("Básico");
      expect(descricaoDoPlano("premium")).toContain("Premium");
    });
  });
});
