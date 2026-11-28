import { FastifyInstance } from "fastify";
import {
  CheckoutRequestSchema,
  CheckoutResponseSchema,
  type CheckoutRequest,
  type CheckoutResponse,
  precoDoPlano,
  descricaoDoPlano,
} from "../lib/schemas.zod.js";
import { AsaasClient } from "../lib/asaas.js";
import * as schema from "../db/schema.js";
import { eq, and } from "drizzle-orm";

export async function processarCheckout(
  db: any,
  asaas: AsaasClient,
  dados: CheckoutRequest
): Promise<CheckoutResponse> {
  const { plano, nome, email, cpf, billingType } = dados;
  const valor = precoDoPlano(plano);

  const aluno = await ensureStudent(db, email, nome, cpf);

  let customerId = aluno.asaesCustomerId;
  if (!customerId) {
    const customer = await asaas.createCustomer({
      name: nome,
      email,
      cpfCnpj: cpf,
    });
    customerId = customer.id;
    await db
      .update(schema.alunos)
      .set({ asaesCustomerId: customerId })
      .where(eq(schema.alunos.id, aluno.id));
  }

  const cobrancaExistente = await db
    .select()
    .from(schema.cobrancas)
    .where(
      and(
        eq(schema.cobrancas.alunoId, aluno.id),
        eq(schema.cobrancas.status, "PENDING")
      )
    )
    .limit(1);

  let cobranca;
  if (cobrancaExistente.length > 0) {
    cobranca = cobrancaExistente[0];
  } else {
    const dueDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const payment = await asaas.createPayment({
      customer: customerId,
      billingType,
      value: valor,
      dueDate,
      description: descricaoDoPlano(plano),
    });

    [cobranca] = await db
      .insert(schema.cobrancas)
      .values({
        asaasId: payment.id,
        alunoId: aluno.id,
        valor,
        status: "PENDING",
      })
      .returning();
  }

  const payment = await asaas.getPayment(cobranca.asaasId);

  const response: CheckoutResponse = {
    cobrancaId: cobranca.id,
    asaasPaymentId: payment.id,
    status: payment.status,
    invoiceUrl: payment.invoiceUrl,
    pixQrCode: payment.pixQrCode,
    pixQrCodeLink: payment.pixQrCodeLink,
    valor: payment.value,
    dueDate: payment.dueDate,
  };

  return response;
}

export async function processarStatus(
  db: any,
  cobrancaId: string
): Promise<{ cobrancaId: string; status: string; valor: number } | null> {
  const [cobranca] = await db
    .select()
    .from(schema.cobrancas)
    .where(eq(schema.cobrancas.id, cobrancaId))
    .limit(1);

  if (!cobranca) return null;

  return { cobrancaId: cobranca.id, status: cobranca.status, valor: cobranca.valor };
}

export function paymentsRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const asaas: AsaasClient = (app as any).asaas;

  app.post(
    "/payments/checkout",
    {
      schema: {
        body: CheckoutRequestSchema,
        response: { 200: CheckoutResponseSchema },
      },
    },
    async (request, reply) => {
      const response = await processarCheckout(db, asaas, request.body as CheckoutRequest);
      return reply.send(response);
    }
  );

  app.get("/payments/:cobrancaId/status", async (request, reply) => {
    const { cobrancaId } = request.params as { cobrancaId: string };
    const status = await processarStatus(db, cobrancaId);

    if (!status) {
      return reply.status(404).send({ erro: "Cobrança não encontrada" });
    }

    return reply.send(status);
  });
}

async function ensureStudent(db: any, email: string, nome: string, cpf?: string) {
  let aluno = await db
    .select()
    .from(schema.alunos)
    .where(eq(schema.alunos.email, email))
    .limit(1);
  aluno = aluno[0];
  if (!aluno) {
    [aluno] = await db
      .insert(schema.alunos)
      .values({ nome, email, cpf })
      .returning();
  }
  return aluno;
}
