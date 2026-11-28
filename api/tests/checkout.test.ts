import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { makeMockDb } from "./mockDb";
import { processarCheckout, processarStatus } from "../src/routes/payments";

describe("checkout de pagamento (Asaas mockado)", () => {
  let db: ReturnType<typeof makeMockDb>;
  let asaasMock: any;

  beforeEach(() => {
    db = makeMockDb();
    asaasMock = {
      createCustomer: vi.fn(),
      createPayment: vi.fn(),
      getPayment: vi.fn(),
    };
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("cria cliente e cobrança no Asaas, salva localmente e retorna dados de pagamento", async () => {
    asaasMock.createCustomer.mockResolvedValue({ id: "cus_abc123" });
    asaasMock.createPayment.mockResolvedValue({
      id: "pay_xyz789",
      status: "PENDING",
      value: 99,
      dueDate: "2026-12-01",
      invoiceUrl: "https://asaas.com/invoice/pay_xyz789",
      pixQrCode: "00020126...",
      pixQrCodeLink: "https://asaas.com/pix/pay_xyz789",
    });
    asaasMock.getPayment.mockResolvedValue({
      id: "pay_xyz789",
      status: "PENDING",
      value: 99,
      dueDate: "2026-12-01",
      invoiceUrl: "https://asaas.com/invoice/pay_xyz789",
      pixQrCode: "00020126...",
      pixQrCodeLink: "https://asaas.com/pix/pay_xyz789",
    });

    const response = await processarCheckout(db, asaasMock, {
      plano: "basico",
      nome: "João Silva",
      email: "joao@exemplo.com",
      billingType: "PIX",
    });

    expect(response.asaasPaymentId).toBe("pay_xyz789");
    expect(response.cobrancaId).toBeDefined();
    expect(response.status).toBe("PENDING");
    expect(response.valor).toBe(99);
    expect(response.pixQrCodeLink).toBe("https://asaas.com/pix/pay_xyz789");

    expect(asaasMock.createCustomer).toHaveBeenCalledWith({
      name: "João Silva",
      email: "joao@exemplo.com",
      cpfCnpj: undefined,
    });
    expect(asaasMock.createPayment).toHaveBeenCalledWith({
      customer: "cus_abc123",
      billingType: "PIX",
      value: 99,
      dueDate: expect.any(String),
      description: expect.stringContaining("Básico"),
    });

    const cob = db._tabelas.cobrancas.find((c: any) => c.asaasId === "pay_xyz789");
    expect(cob).toBeDefined();
    expect(cob.status).toBe("PENDING");
    expect(cob.valor).toBe(99);

    const aluno = db._tabelas.alunos.find((a: any) => a.email === "joao@exemplo.com");
    expect(aluno).toBeDefined();
    expect(aluno.asaesCustomerId).toBe("cus_abc123");
  });

  it("reutiliza cobrança PENDING existente para o mesmo aluno", async () => {
    asaasMock.createCustomer.mockResolvedValue({ id: "cus_reuso" });
    asaasMock.createPayment.mockResolvedValue({
      id: "pay_reuso",
      status: "PENDING",
      value: 199,
      dueDate: "2026-12-05",
      invoiceUrl: "https://asaas.com/invoice/pay_reuso",
      pixQrCode: null,
      pixQrCodeLink: null,
    });
    asaasMock.getPayment.mockResolvedValue({
      id: "pay_reuso",
      status: "PENDING",
      value: 199,
      dueDate: "2026-12-05",
      invoiceUrl: "https://asaas.com/invoice/pay_reuso",
      pixQrCode: null,
      pixQrCodeLink: null,
    });

    await processarCheckout(db, asaasMock, {
      plano: "premium",
      nome: "Ana",
      email: "ana@exemplo.com",
    });

    await processarCheckout(db, asaasMock, {
      plano: "premium",
      nome: "Ana",
      email: "ana@exemplo.com",
    });

    expect(asaasMock.createPayment).toHaveBeenCalledTimes(1);
  });

  it("processarStatus retorna null para cobrança inexistente", async () => {
    const status = await processarStatus(db, "nao-existe");
    expect(status).toBeNull();
  });
});
