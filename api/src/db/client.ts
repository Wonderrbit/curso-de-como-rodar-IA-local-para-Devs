import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq } from "drizzle-orm";
import * as schema from "./schema.js";
import * as path from "node:path";
import * as fs from "node:fs";

export function createDb(dbUrl: string) {
  const dbPath = path.resolve(dbUrl);
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  return drizzle(sqlite, { schema });
}

export type Db = ReturnType<typeof createDb>;

export async function ensureStudent(
  db: Db,
  email: string,
  nome: string,
  cpf?: string
) {
  let aluno = await db.query.alunos.findFirst({ where: eq(schema.alunos.email, email) });
  if (!aluno) {
    [aluno] = await db
      .insert(schema.alunos)
      .values({ nome, email, cpf })
      .returning();
  }
  return aluno;
}
