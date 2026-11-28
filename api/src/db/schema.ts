import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const alunos = sqliteTable("alunos", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  nome: text("nome").notNull(),
  email: text("email").notNull().unique(),
  cpf: text("cpf"),
  asaasCustomerId: text("asaas_customer_id"),
  criadoEm: integer("criado_em").notNull().$defaultFn(() => Date.now()),
});

export const cobrancas = sqliteTable("cobrancas", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  asaasId: text("asaas_id").notNull().unique(),
  alunoId: text("aluno_id").notNull().references(() => alunos.id),
  valor: real("valor").notNull(),
  status: text("status", {
    enum: ["PENDING", "RECEIVED", "CONFIRMED", "REFUNDED", "CHARGEBACK"],
  })
    .notNull()
    .default("PENDING"),
  criadoEm: integer("criado_em").notNull().$defaultFn(() => Date.now()),
  atualizadoEm: integer("atualizado_em").notNull().$defaultFn(() => Date.now()),
});

export const accessTokens = sqliteTable("access_tokens", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  hash: text("hash").notNull().unique(),
  alunoId: text("aluno_id").notNull().references(() => alunos.id),
  expiraEm: integer("expira_em").notNull(),
  revogadoEm: integer("revogado_em"),
  criadoEm: integer("criado_em").notNull().$defaultFn(() => Date.now()),
  ultimoUsoEm: integer("ultimo_uso_em"),
});

export const webhookEvents = sqliteTable("webhook_events", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  asaasEventId: text("asaas_event_id").notNull().unique(),
  tipo: text("tipo").notNull(),
  processado: integer("processado", { mode: "boolean" }).notNull().default(false),
  criadoEm: integer("criado_em").notNull().$defaultFn(() => Date.now()),
});
