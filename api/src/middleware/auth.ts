import { FastifyInstance } from "fastify";
import { findValidToken, markTokenUsed } from "../lib/token.js";

export function authMiddleware(app: FastifyInstance) {
  const db = (app as any).db;

  app.addHook("onRequest", async (request, reply) => {
    const url = request.routerPath ?? request.url;
    if (!url.startsWith("/course") && !url.startsWith("/labs")) {
      return;
    }

    const authHeader = request.headers.authorization as string | undefined;
    const queryToken = (request.query as { token?: string }).token;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : queryToken;

    if (!token) {
      return reply.status(401).send({ erro: "Token de acesso não informado" });
    }

    const record = await findValidToken(db, token);
    if (!record) {
      return reply.status(403).send({ erro: "Token inválido, expirado ou revogado" });
    }

    await markTokenUsed(db, record.id);

    (request as any).alunoId = record.alunoId;
    (request as any).accessTokenId = record.id;
  });
}

export function requireAluno(request: any) {
  if (!request.alunoId) {
    throw new Error("Aluno não autenticado");
  }
  return request.alunoId;
}
