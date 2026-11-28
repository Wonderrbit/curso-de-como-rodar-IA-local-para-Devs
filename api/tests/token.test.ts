import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { makeMockDb } from "./mockDb";
import {
  generateToken,
  hashToken,
  issueToken,
  findValidToken,
  markTokenUsed,
  revokeTokensByAluno,
  signDownload,
  verifyDownloadSig,
} from "../src/lib/token";

describe("emissão e validação de token de acesso", () => {
  let db: ReturnType<typeof makeMockDb>;

  beforeEach(() => {
    db = makeMockDb();
    vi.stubEnv("DOWNLOAD_SIGNING_SECRET", "segredo-teste-de-32-caracteres-xyz");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("generateToken produz base64url de 43 chars (32 bytes)", () => {
    const token = generateToken();
    expect(typeof token).toBe("string");
    expect(token.length).toBe(43);
    expect(/^[A-Za-z0-9_-]+$/.test(token)).toBe(true);
  });

  it("dois tokens gerados são diferentes", () => {
    expect(generateToken()).not.toBe(generateToken());
  });

  it("hashToken produz SHA-256 hex de 64 chars", () => {
    const hash = hashToken("qualquer-token");
    expect(hash.length).toBe(64);
    expect(/^[0-9a-f]+$/.test(hash)).toBe(true);
  });

  it("issueToken gera token e armazena apenas o hash (nunca texto claro)", async () => {
    const { token, accessTokenId } = await issueToken(db, "aluno_1");
    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);

    const linha = db._tabelas.access_tokens.find((t: any) => t.id === accessTokenId);
    expect(linha.hash).toBe(hashToken(token));
    expect(linha.hash).not.toBe(token);
    expect(linha.alunoId).toBe("aluno_1");
  });

  it("findValidToken retorna registro para token válido", async () => {
    const { token } = await issueToken(db, "aluno_1");
    const record = await findValidToken(db, token);
    expect(record).not.toBeNull();
    expect(record!.alunoId).toBe("aluno_1");
    expect(record!.revogadoEm).toBeNull();
  });

  it("findValidToken retorna null para token inexistente", async () => {
    expect(await findValidToken(db, "nao-existe")).toBeNull();
  });

  it("findValidToken retorna null para token revogado", async () => {
    const { token } = await issueToken(db, "aluno_1");
    await revokeTokensByAluno(db, "aluno_1");
    expect(await findValidToken(db, token)).toBeNull();
  });

  it("markTokenUsed preenche ultimoUsoEm", async () => {
    const { token, accessTokenId } = await issueToken(db, "aluno_1");
    await markTokenUsed(db, accessTokenId);
    const record = await findValidToken(db, token);
    expect(record!.ultimoUsoEm).not.toBeNull();
  });

  it("revokeTokensByAluno revoga apenas tokens do aluno informado", async () => {
    await issueToken(db, "aluno_1");
    await issueToken(db, "aluno_1");
    await issueToken(db, "aluno_2");

    await revokeTokensByAluno(db, "aluno_1");

    const c1 = db._tabelas.access_tokens.filter(
      (t: any) => t.alunoId === "aluno_1" && t.revogadoEm == null
    );
    expect(c1.length).toBe(0);

    const c2 = db._tabelas.access_tokens.filter(
      (t: any) => t.alunoId === "aluno_2" && t.revogadoEm == null
    );
    expect(c2.length).toBe(1);
  });

  it("signDownload + verifyDownloadSig: válido, expirado e url diferente", () => {
    const url = "/course/downloads/aula-1.pdf";
    const assinado = signDownload(url, 60_000);
    const [, query] = assinado.split("?");
    const params = Object.fromEntries(new URLSearchParams(query));
    const exp = Number(params.exp);
    const sig = params.sig as string;

    expect(verifyDownloadSig(url, exp, sig)).toBe(true);
    expect(verifyDownloadSig(url, Date.now() - 1000, sig)).toBe(false);
    expect(verifyDownloadSig("/outro.pdf", exp, sig)).toBe(false);
  });
});
