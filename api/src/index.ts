import fastify, { FastifyInstance } from "fastify";
import fastifyCors from "@fastify/cors";
import fastifyRateLimit from "@fastify/rate-limit";
import { paymentsRoutes } from "./routes/payments.js";
import { webhookRoutes } from "./routes/webhook.js";
import { accessRoutes } from "./routes/access.js";
import { authMiddleware } from "./middleware/auth.js";
import { createDb } from "./db/client.js";
import { AsaasClient } from "./lib/asaas.js";
import dotenv from "dotenv";

dotenv.config();

export function buildApp() {
  const app = fastify({ logger: true });

  app.register(fastifyCors, { origin: true, methods: ["GET", "POST", "OPTIONS"] });
  app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: 60 * 1000,
  });

  const dbUrl = process.env.DATABASE_URL ?? "./data/dev.sqlite";
  const db = createDb(dbUrl);
  const asaas = new AsaasClient(
    process.env.ASAAS_API_KEY ?? "",
    (process.env.ASAAS_ENV ?? "sandbox") as "sandbox" | "production"
  );

  app.decorate("db", db);
  app.decorate("asaas", asaas);

  app.register(webhookRoutes);
  app.register(paymentsRoutes);
  app.register(accessRoutes);
  app.register(authMiddleware);

  app.get("/health", async () => ({ status: "ok" }));

  return { app, db };
}

const { app } = buildApp();

const port = Number(process.env.PORT ?? 3333);
const host = "0.0.0.0";

app.listen({ port, host }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  app.log.info(`API rodando em http://${host}:${port}`);
});

export default app;
