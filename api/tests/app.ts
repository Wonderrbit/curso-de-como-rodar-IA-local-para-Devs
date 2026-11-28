import fastify from "fastify";
import { webhookRoutes } from "../src/routes/webhook";
import { paymentsRoutes } from "../src/routes/payments";
import { accessRoutes } from "../src/routes/access";
import { authMiddleware } from "../src/middleware/auth";

export async function makeApp(db: any, asaas?: any) {
  const app = fastify({ logger: false });
  app.decorate("db", db);
  if (asaas) app.decorate("asaas", asaas);
  app.register(webhookRoutes);
  app.register(paymentsRoutes);
  app.register(accessRoutes);
  app.register(authMiddleware);
  await app.ready();
  return app;
}
