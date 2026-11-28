import { FastifyInstance } from "fastify";
import { TokenValidateRequestSchema, TokenValidateResponseSchema } from "../lib/schemas.zod.js";
import { findValidToken } from "../lib/token.js";

export function accessRoutes(app: FastifyInstance) {
  const db = (app as any).db;

  app.post<{ Body: unknown }>("/access/validate", {
    schema: {
      body: TokenValidateRequestSchema,
      response: { 200: TokenValidateResponseSchema },
    },
  }, async (request, reply) => {
    const { token } = request.body as { token: string };
    const record = await findValidToken(db, token);
    if (!record) {
      return reply.send({ valido: false });
    }
    return reply.send({
      valido: true,
      alunoId: record.alunoId,
      expiraEm: record.expiraEm,
    });
  });

  app.get("/downloads/:arquivo", async (request, reply) => {
    const { arquivo } = request.params as { arquivo: string };
    const { exp, sig } = request.query as { exp: string; sig: string };

    const expNum = Number(exp);

    if (!exp || !sig) {
      return reply.status(400).send({ erro: "Link de download inválido" });
    }

    const { verifyDownloadSig } = await import("../lib/token.js");
    const ok = verifyDownloadSig(`/course/downloads/${arquivo}`, expNum, sig);
    if (!ok) {
      return reply.status(403).send({ erro: "Link expirado ou inválido" });
    }

    return reply.send({
      arquivo,
      url: `${process.env.PUBLIC_API_URL}/course/downloads/${arquivo}?exp=${expNum}&sig=${sig}`,
      validoAte: expNum,
    });
  });
}
