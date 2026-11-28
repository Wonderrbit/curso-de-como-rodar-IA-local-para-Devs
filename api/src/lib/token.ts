import {
  randomBytes,
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import * as schema from "../db/schema.js";
import type { Db } from "../db/client.js";
import { eq, and, isNull } from "drizzle-orm";

export const TOKEN_EXPIRATION_DAYS = 365;
export const TOKEN_BYTES = 32; // 256 bits

export function generateToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueToken(db: any, alunoId: string) {
  const token = generateToken();
  const hash = hashToken(token);
  const expiraEm = Date.now() + TOKEN_EXPIRATION_DAYS * 24 * 60 * 60 * 1000;

  const [created] = await db
    .insert(schema.accessTokens)
    .values({ hash, alunoId, expiraEm, revogadoEm: null })
    .returning();

  return { token, accessTokenId: created.id };
}

export async function findValidToken(db: any, token: string) {
  const hash = hashToken(token);
  const now = Date.now();
  const rows = await db
    .select()
    .from(schema.accessTokens)
    .where(eq(schema.accessTokens.hash, hash))
    .limit(1);
  const record = rows[0];
  if (!record) return null;
  if (record.revogadoEm) return null;
  if (now > record.expiraEm) return null;
  return record;
}

export async function markTokenUsed(db: any, tokenId: string) {
  await db
    .update(schema.accessTokens)
    .set({ ultimoUsoEm: Date.now() })
    .where(eq(schema.accessTokens.id, tokenId));
}

export async function revokeTokensByAluno(db: any, alunoId: string) {
  await db
    .update(schema.accessTokens)
    .set({ revogadoEm: Date.now() })
    .where(eq(schema.accessTokens.alunoId, alunoId));
}

export function signDownload(url: string, ttlMs = 10 * 60 * 1000): string {
  const secret = process.env.DOWNLOAD_SIGNING_SECRET;
  if (!secret) throw new Error("DOWNLOAD_SIGNING_SECRET não configurado");
  const exp = Date.now() + ttlMs;
  const message = `${url}:${exp}`;
  const sig = createHmac("sha256", secret).update(message).digest("base64url");
  return `${url}?exp=${exp}&sig=${encodeURIComponent(sig)}`;
}

export function verifyDownloadSig(url: string, exp: number, sig: string): boolean {
  const secret = process.env.DOWNLOAD_SIGNING_SECRET;
  if (!secret) return false;
  if (Date.now() > exp) return false;
  const message = `${url}:${exp}`;
  const expected = createHmac("sha256", secret).update(message).digest("base64url");
  try {
    return timingSafeEqual(Buffer.from(sig, "base64url"), Buffer.from(expected, "base64url"));
  } catch {
    return false;
  }
}
