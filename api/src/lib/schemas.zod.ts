import { z } from "zod";

export const PlanoSchema = z.enum(["basico", "premium"]);

export const BillingTypeSchema = z.enum(["PIX", "BOLETO", "CREDIT_CARD"]);

export const CheckoutRequestSchema = z.object({
  plano: PlanoSchema,
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  cpf: z.string().optional(),
  billingType: BillingTypeSchema.default("PIX"),
});

export type CheckoutRequest = z.infer<typeof CheckoutRequestSchema>;

export const CheckoutResponseSchema = z.object({
  cobrancaId: z.string(),
  asaasPaymentId: z.string(),
  status: z.string(),
  invoiceUrl: z.string().optional(),
  pixQrCode: z.string().optional(),
  pixQrCodeLink: z.string().optional(),
  valor: z.number(),
  dueDate: z.string(),
});

export type CheckoutResponse = z.infer<typeof CheckoutResponseSchema>;

export const WebhookEventSchema = z.object({
  id: z.string(),
  event: z.string(),
  dateCreated: z.string().optional(),
  payment: z.object({
    id: z.string(),
    status: z.string(),
    customer: z.string(),
    value: z.number().optional(),
    description: z.string().optional(),
  }),
});

export type WebhookEvent = z.infer<typeof WebhookEventSchema>;

export const TokenValidateRequestSchema = z.object({
  token: z.string().min(1),
});

export type TokenValidateRequest = z.infer<typeof TokenValidateRequestSchema>;

export const TokenValidateResponseSchema = z.object({
  valido: z.boolean(),
  alunoId: z.string().optional(),
  expiraEm: z.number().optional(),
});

export type TokenValidateResponse = z.infer<typeof TokenValidateResponseSchema>;

export const DownloadQuerySchema = z.object({
  exp: z.string().transform((val) => Number(val)),
  sig: z.string(),
});

export type DownloadQuery = z.infer<typeof DownloadQuerySchema>;

const PRECOS: Record<string, number> = {
  basico: 99,
  premium: 199,
};

export function precoDoPlano(plano: string): number {
  const preco = PRECOS[plano];
  if (preco === undefined) {
    throw new Error(`Plano desconhecido: ${plano}`);
  }
  return preco;
}

export function descricaoDoPlano(plano: string): string {
  return plano === "premium"
    ? "IA Local para Devs - Plano Premium (acesso a todos os módulos e labs)"
    : "IA Local para Devs - Plano Básico (acesso a módulos e labs)";
}
