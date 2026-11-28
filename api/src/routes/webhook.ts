import { FastifyInstance } from "fastify";
import { WebhookEventSchema } from "../lib/schemas.zod.js";
import * as schema from "../db/schema.js";
import { eq, and, isNull } from "drizzle-orm";
import { issueToken, revokeTokensByAluno } from "../lib/token.js";

const EVENTOS_LIBERAM_ACESSO = new Set(["PAYMENT_RECEIVED", "PAYMENT_CONFIRMED"]);
const EVENTOS_REVOGAM_ACESSO = new Set([
  "PAYMENT_REFUNDED",
  "PAYMENT_PARTIALLY_REFUNDED",
  "PAYMENT_CHARGEBACK_REQUESTED",
]);

export function validarHeaderWebhook(
  headers: any,
  tokenEsperado: string | undefined
): { valido: boolean; status: number } {
  if (!tokenEsperado) {
    return { valido: false, status: 500 };
  }
  const headerToken = headers["asaas-access-token"] as string | undefined;
  if (!headerToken || headerToken !== tokenEsperado) {
    return { valido: false, status: 401 };
  }
  return { valido: true, status: 200 };
}

export function webhookRoutes(app: FastifyInstance) {
  const db = (app as any).db;

  app.post<{ Body: unknown }>("/webhooks/asaas", async (request, reply) => {
    const authToken = process.env.ASAAS_WEBHOOK_TOKEN;
    const validacao = validarHeaderWebhook(request.headers, authToken);
    if (!validacao.valido) {
      app.log.warn("Webhook rejeitado: token de autenticação inválido ou ausente");
      return reply.status(validacao.status).send({ erro: "Não autorizado" });
    }

    const parsed = WebhookEventSchema.safeParse(request.body);
    if (!parsed.success) {
      app.log.warn("Webhook rejeitado: payload inválido");
      return reply.status(400).send({ erro: "Payload inválido" });
    }

    const { id: eventoId, event: tipoEvento, payment } = parsed.data;

    const [jaProcessado] = await db
      .select()
      .from(schema.webhookEvents)
      .where(eq(schema.webhookEvents.asaasEventId, eventoId))
      .limit(1);

    if (jaProcessado) {
      app.log.info({ eventoId, tipoEvento }, "Evento duplicado ignorado (idempotência)");
      return reply.status(200).send({ recebido: true, duplicado: true });
    }

    await db.insert(schema.webhookEvents).values({
      asaasEventId: eventoId,
      tipo: tipoEvento,
      processado: true,
    });

    void reply.status(200).send({ recebido: true });

    await processarEvento(db, tipoEvento, payment, app.log);
  });
}

export async function processarEvento(db: any, tipoEvento: string, payment: any, log: any) {
  const { id: paymentId, status } = payment;

  const [cobranca] = await db
    .select()
    .from(schema.cobrancas)
    .where(eq(schema.cobrancas.asaasId, paymentId))
    .limit(1);

  if (!cobranca) {
    log.warn({ paymentId }, "Webhook: cobrança não encontrada localmente");
    return;
  }

  const [aluno] = await db
    .select()
    .from(schema.alunos)
    .where(eq(schema.alunos.id, cobranca.alunoId))
    .limit(1);

  if (!aluno) {
    log.warn({ cobrancaId: cobranca.id }, "Webhook: aluno não encontrado");
    return;
  }

  await db
    .update(schema.cobrancas)
    .set({ status, atualizadoEm: Date.now() })
    .where(eq(schema.cobrancas.id, cobranca.id));

  if (EVENTOS_LIBERAM_ACESSO.has(tipoEvento)) {
    const tokens = await db
      .select()
      .from(schema.accessTokens)
      .where(eq(schema.accessTokens.alunoId, aluno.id))
      .limit(50);
    const agora = Date.now();
    const temValido = tokens.some(
      (t: any) => !t.revogadoEm && agora <= t.expiraEm
    );
    if (!temValido) {
      await issueToken(db, aluno.id);
      log.info(
        { alunoId: aluno.id, evento: tipoEvento },
        "Acesso liberado: token emitido"
      );
    }
    return;
  }

  if (EVENTOS_REVOGAM_ACESSO.has(tipoEvento)) {
    await revokeTokensByAluno(db, aluno.id);
    log.info(
      { alunoId: aluno.id, evento: tipoEvento },
      "Acesso revogado: reembolso/chargeback"
    );
  }
}
