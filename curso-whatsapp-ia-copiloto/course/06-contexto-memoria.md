# M5 — Contexto, Memória e RAG Leve

> **Objetivo:** Implementar memória híbrida (curto + longo prazo) com SQLite + busca vetorial (extensão vec0) para RAG local.

---

## 1. Arquitetura de Memória

```
┌─────────────────────────────────────────────────────────────────┐
│                      SISTEMA DE MEMÓRIA                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │  CURTO PRAZO     │    │  LONGO PRAZO     │                  │
│  │  (Contexto Ativo)│    │  (Persistente)   │                  │
│  ├──────────────────┤    ├──────────────────┤                  │
│  │ • Últimas 20 msgs│    │ • SQLite         │                  │
│  │ • Em RAM         │    │ • vec0 (vetorial)│                  │
│  │ • Por sessão     │    │ • Embeddings     │                  │
│  │ • TTL: sessão    │    │ • TTL: 30 dias   │                  │
│  └────────┬─────────┘    └────────┬─────────┘                  │
│           │                       │                            │
│           └───────────┬───────────┘                            │
│                       ▼                                        │
│            ┌─────────────────────┐                             │
│            │   ORQUESTRADOR      │                             │
│            │   Injeta contexto   │                             │
│            │   + busca RAG       │                             │
│            └─────────────────────┘                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Schema SQLite + vec0

**Arquivo: `src/memory/schema.sql`**

```sql
-- Habilita extensão vec0 (compile ou use better-sqlite3 com vec0)
-- https://github.com/asg017/sqlite-vec

-- Tabela de conversas (curto prazo + histórico)
CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id TEXT NOT NULL,           -- "5511999999999@s.whatsapp.net"
  role TEXT NOT NULL,                 -- 'user' | 'assistant' | 'tool' | 'system'
  content TEXT NOT NULL,
  tool_call_id TEXT,                  -- Para mensagens de tool
  tool_name TEXT,                     -- Nome da tool executada
  metadata TEXT,                      -- JSON extra (tokens, provider, etc.)
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_conversations_contact 
  ON conversations(contact_id, created_at DESC);

-- Tabela de memórias vetoriais (longo prazo - RAG)
CREATE VIRTUAL TABLE IF NOT EXISTS memories USING vec0(
  embedding float[384],               -- nomic-embed-text = 384 dims
  content TEXT,                       -- Texto original
  contact_id TEXT,                    -- Dono da memória
  type TEXT,                          -- 'preference' | 'fact' | 'document' | 'note'
  source TEXT,                        -- 'user' | 'assistant' | 'tool' | 'import'
  metadata TEXT,                      -- JSON: {tags: [], importance: 0-1, ...}
  created_at INTEGER                  -- Unix timestamp
);

-- Índice auxiliar para filtros
CREATE TABLE IF NOT EXISTS memories_meta (
  rowid INTEGER PRIMARY KEY,          -- Matches vec0 rowid
  contact_id TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_memories_meta_contact 
  ON memories_meta(contact_id, type, created_at DESC);

-- Tabela de fatos extraídos (structured memory)
CREATE TABLE IF NOT EXISTS facts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id TEXT NOT NULL,
  key TEXT NOT NULL,                  -- "favorite_color", "work_schedule"
  value TEXT NOT NULL,                -- "azul", "9h-18h seg-sex"
  confidence REAL DEFAULT 1.0,        -- 0.0 a 1.0
  source TEXT,                        -- 'explicit' | 'inferred'
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  UNIQUE(contact_id, key)
);

CREATE INDEX IF NOT EXISTS idx_facts_contact ON facts(contact_id);
```

---

## 3. Cliente SQLite + vec0

**Arquivo: `src/memory/sqlite.ts`**

```typescript
import Database from 'better-sqlite3';
import { vec0 } from 'sqlite-vec'; // Requer build nativo ou use better-sqlite3-vec
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from '../utils/logger';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ConversationMessage {
  id?: number;
  contact_id: string;
  role: 'user' | 'assistant' | 'tool' | 'system';
  content: string;
  tool_call_id?: string;
  tool_name?: string;
  metadata?: Record<string, unknown>;
  created_at?: number;
}

export interface MemoryVector {
  rowid?: number;
  embedding: Float32Array;  // 384 dims
  content: string;
  contact_id: string;
  type: 'preference' | 'fact' | 'document' | 'note';
  source: 'user' | 'assistant' | 'tool' | 'import';
  metadata?: Record<string, unknown>;
  created_at?: number;
}

export interface Fact {
  id?: number;
  contact_id: string;
  key: string;
  value: string;
  confidence: number;
  source: 'explicit' | 'inferred';
  created_at?: number;
  updated_at?: number;
}

export class MemoryDB {
  private db: Database.Database;
  private vec0Loaded = false;

  constructor(dbPath: string = process.env.DB_PATH || './data/copilot.sqlite') {
    // Garante diretório
    const dir = path.dirname(dbPath);
    const fs = require('fs');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    
    this.initSchema();
    this.loadVec0();
  }

  private initSchema() {
    const schema = require('fs').readFileSync(
      path.join(__dirname, 'schema.sql'), 'utf-8'
    );
    
    // Executa cada statement
    const statements = schema.split(';').filter(s => s.trim());
    for (const stmt of statements) {
      try {
        this.db.exec(stmt);
      } catch (e) {
        // Ignora erros de "already exists"
        if (!String(e).includes('already exists')) {
          logger.warn('Schema statement failed', { stmt: stmt.slice(0, 100), error: e });
        }
      }
    }
  }

  private loadVec0() {
    try {
      // Tenta carregar extensão vec0
      this.db.loadExtension('vec0');
      this.vec0Loaded = true;
      logger.info('✅ sqlite-vec carregado');
    } catch (e) {
      logger.warn('⚠️ sqlite-vec não disponível (RAG desabilitado)', { error: String(e) });
      this.vec0Loaded = false;
    }
  }

  // ========== CONVERSAS (Curto Prazo) ==========

  saveMessage(msg: ConversationMessage): number {
    const stmt = this.db.prepare(`
      INSERT INTO conversations (contact_id, role, content, tool_call_id, tool_name, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      msg.contact_id,
      msg.role,
      msg.content,
      msg.tool_call_id || null,
      msg.tool_name || null,
      msg.metadata ? JSON.stringify(msg.metadata) : null,
      msg.created_at || Math.floor(Date.now() / 1000)
    );
    return result.lastInsertRowid as number;
  }

  getRecentMessages(contactId: string, limit: number = 20): ConversationMessage[] {
    const stmt = this.db.prepare(`
      SELECT * FROM conversations 
      WHERE contact_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    const rows = stmt.all(contactId, limit) as any[];
    return rows.reverse().map(r => ({
      ...r,
      metadata: r.metadata ? JSON.parse(r.metadata) : undefined
    }));
  }

  clearOldMessages(contactId: string, keepCount: number = 50): number {
    const stmt = this.db.prepare(`
      DELETE FROM conversations 
      WHERE contact_id = ? 
      AND id NOT IN (
        SELECT id FROM conversations 
        WHERE contact_id = ? 
        ORDER BY created_at DESC 
        LIMIT ?
      )
    `);
    const result = stmt.run(contactId, contactId, keepCount);
    return result.changes;
  }

  // ========== MEMÓRIAS VETORIAIS (RAG - Longo Prazo) ==========

  async saveMemory(memory: MemoryVector): Promise<number> {
    if (!this.vec0Loaded) {
      logger.warn('vec0 não carregado, pulando saveMemory');
      return -1;
    }

    const embedding = Array.from(memory.embedding); // Float32Array -> number[]
    const metadata = memory.metadata ? JSON.stringify(memory.metadata) : null;
    const createdAt = memory.created_at || Math.floor(Date.now() / 1000);

    const stmt = this.db.prepare(`
      INSERT INTO memories (embedding, content, contact_id, type, source, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      JSON.stringify(embedding), // vec0 aceita JSON array
      memory.content,
      memory.contact_id,
      memory.type,
      memory.source,
      metadata,
      createdAt
    );

    const rowid = result.lastInsertRowid as number;
    
    // Atualiza meta table
    this.db.prepare(`
      INSERT INTO memories_meta (rowid, contact_id, type, created_at)
      VALUES (?, ?, ?, ?)
    `).run(rowid, memory.contact_id, memory.type, createdAt);

    return rowid;
  }

  async searchMemories(
    contactId: string,
    queryEmbedding: Float32Array,
    options: {
      limit?: number;
      type?: MemoryVector['type'];
      minScore?: number;
    } = {}
  ): Promise<Array<MemoryVector & { score: number }>> {
    if (!this.vec0Loaded) return [];

    const { limit = 5, type, minScore = 0.3 } = options;
    const queryVec = JSON.stringify(Array.from(queryEmbedding));

    let sql = `
      SELECT m.rowid, m.content, m.contact_id, m.type, m.source, m.metadata, m.created_at,
             vec_distance_cosine(m.embedding, ?) as distance
      FROM memories m
      JOIN memories_meta mm ON m.rowid = mm.rowid
      WHERE mm.contact_id = ?
    `;
    const params: any[] = [queryVec, contactId];

    if (type) {
      sql += ' AND mm.type = ?';
      params.push(type);
    }

    sql += ' ORDER BY distance ASC LIMIT ?';
    params.push(limit);

    const stmt = this.db.prepare(sql);
    const rows = stmt.all(...params) as any[];

    return rows
      .filter(r => 1 - r.distance >= minScore) // cosine similarity = 1 - distance
      .map(r => ({
        rowid: r.rowid,
        embedding: new Float32Array(0), // Não retorna embedding para economizar
        content: r.content,
        contact_id: r.contact_id,
        type: r.type,
        source: r.source,
        metadata: r.metadata ? JSON.parse(r.metadata) : undefined,
        created_at: r.created_at,
        score: 1 - r.distance
      }));
  }

  // ========== FATOS ESTRUTURADOS ==========

  upsertFact(fact: Fact): number {
    const stmt = this.db.prepare(`
      INSERT INTO facts (contact_id, key, value, confidence, source, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(contact_id, key) DO UPDATE SET
        value = excluded.value,
        confidence = excluded.confidence,
        source = excluded.source,
        updated_at = excluded.updated_at
    `);
    const now = Math.floor(Date.now() / 1000);
    const result = stmt.run(
      fact.contact_id,
      fact.key,
      fact.value,
      fact.confidence,
      fact.source,
      fact.created_at || now,
      fact.updated_at || now
    );
    return result.lastInsertRowid as number;
  }

  getFacts(contactId: string): Fact[] {
    const stmt = this.db.prepare('SELECT * FROM facts WHERE contact_id = ?');
    return stmt.all(contactId) as Fact[];
  }

  getFact(contactId: string, key: string): Fact | undefined {
    const stmt = this.db.prepare('SELECT * FROM facts WHERE contact_id = ? AND key = ?');
    return stmt.get(contactId, key) as Fact | undefined;
  }

  // ========== UTILITÁRIOS ==========

  close() {
    this.db.close();
  }

  // Backup (útil para dev)
  backup(backupPath: string) {
    this.db.backup(backupPath).step(-1);
  }
}

export const memoryDB = new MemoryDB();
```

---

## 4. Serviço de Memória (Camada Alta)

**Arquivo: `src/memory/service.ts`**

```typescript
import { memoryDB, ConversationMessage, MemoryVector } from './sqlite';
import { ollama } from '../llm/ollama';
import { logger } from '../utils/logger';

export interface ContextBundle {
  recentMessages: ConversationMessage[];
  relevantMemories: Array<MemoryVector & { score: number }>;
  facts: Record<string, string>;
  systemPrompt: string;
}

export class MemoryService {
  private maxRecentMessages = 20;
  private maxRelevantMemories = 5;
  private minMemoryScore = 0.35;

  async buildContext(contactId: string, userMessage: string): Promise<ContextBundle> {
    // 1. Mensagens recentes (curto prazo)
    const recentMessages = memoryDB.getRecentMessages(contactId, this.maxRecentMessages);

    // 2. Embedding da mensagem atual para busca RAG
    const queryEmbedding = await ollama.embeddings(userMessage);

    // 3. Memórias relevantes (longo prazo - RAG)
    const relevantMemories = await memoryDB.searchMemories(contactId, queryEmbedding, {
      limit: this.maxRelevantMemories,
      minScore: this.minMemoryScore
    });

    // 4. Fatos estruturados
    const facts = memoryDB.getFacts(contactId).reduce((acc, f) => {
      acc[f.key] = f.value;
      return acc;
    }, {} as Record<string, string>);

    // 5. System prompt dinâmico
    const systemPrompt = this.buildSystemPrompt(facts, relevantMemories);

    return {
      recentMessages,
      relevantMemories,
      facts,
      systemPrompt
    };
  }

  private buildSystemPrompt(
    facts: Record<string, string>,
    memories: Array<MemoryVector & { score: number }>
  ): string {
    let prompt = `Você é um assistente pessoal no WhatsApp.`;

    if (Object.keys(facts).length > 0) {
      prompt += `\n\nFatos conhecidos sobre o usuário:`;
      for (const [key, value] of Object.entries(facts)) {
        prompt += `\n- ${key}: ${value}`;
      }
    }

    if (memories.length > 0) {
      prompt += `\n\nMemórias relevantes (similaridade semântica):`;
      for (const mem of memories) {
        prompt += `\n- [${mem.type}] ${mem.content} (score: ${mem.score.toFixed(2)})`;
      }
    }

    prompt += `\n\nUse essas informações para personalizar respostas. Não as exponha diretamente a menos que perguntado.`;

    return prompt;
  }

  // Salva mensagem no histórico
  async saveConversationMessage(msg: ConversationMessage): Promise<void> {
    memoryDB.saveMessage(msg);
  }

  // Extrai e salva fatos/memórias da conversa (rodar periodicamente ou via tool)
  async extractAndSaveMemories(
    contactId: string,
    messages: ConversationMessage[],
    source: 'user' | 'assistant' = 'user'
  ): Promise<void> {
    // Pega últimas mensagens do usuário
    const userMessages = messages
      .filter(m => m.role === 'user' && m.contact_id === contactId)
      .slice(-5)
      .map(m => m.content)
      .join('\n');

    if (!userMessages.trim()) return;

    // Prompt para extrair fatos/preferências
    const extractionPrompt = `Analise as mensagens do usuário e extraia:
1. Preferências explícitas (ex: "gosto de café preto")
2. Fatos pessoais (ex: "trabalho das 9 às 18")
3. Metas/objetivos (ex: "quero aprender TypeScript")

Retorne APENAS JSON válido:
{
  "facts": [{"key": "chave", "value": "valor", "confidence": 0.9}],
  "preferences": [{"content": "texto", "type": "preference"}]
}`;

    try {
      const response = await ollama.chat([
        { role: 'system', content: extractionPrompt },
        { role: 'user', content: userMessages }
      ], { temperature: 0.1, num_predict: 512 });

      const extracted = JSON.parse(response.content);
      
      // Salva fatos
      for (const fact of extracted.facts || []) {
        memoryDB.upsertFact({
          contact_id: contactId,
          key: fact.key,
          value: fact.value,
          confidence: fact.confidence || 0.8,
          source: 'inferred'
        });
      }

      // Salva preferências como memórias vetoriais
      for (const pref of extracted.preferences || []) {
        const embedding = await ollama.embeddings(pref.content);
        await memoryDB.saveMemory({
          embedding,
          content: pref.content,
          contact_id: contactId,
          type: pref.type || 'preference',
          source
        });
      }

      logger.info('🧠 Memórias extraídas', { contactId, facts: extracted.facts?.length, prefs: extracted.preferences?.length });
    } catch (e) {
      logger.warn('Falha ao extrair memórias', { error: String(e) });
    }
  }

  // Tool para o LLM salvar memória explicitamente
  async rememberFact(contactId: string, key: string, value: string, confidence = 1.0): Promise<string> {
    memoryDB.upsertFact({
      contact_id: contactId,
      key,
      value,
      confidence,
      source: 'explicit'
    });
    return `Fato salvo: ${key} = ${value}`;
  }

  // Tool para buscar memórias (RAG)
  async searchMemories(contactId: string, query: string, limit = 5): Promise<string> {
    const embedding = await ollama.embeddings(query);
    const results = await memoryDB.searchMemories(contactId, embedding, { limit });
    
    if (results.length === 0) return 'Nenhuma memória relevante encontrada.';
    
    return results.map((r, i) => 
      `${i + 1}. [${r.type}] ${r.content} (relevância: ${(r.score * 100).toFixed(0)}%)`
    ).join('\n');
  }
}

export const memoryService = new MemoryService();
```

---

## 5. Integração no Orquestrador

**Atualização em `src/llm/orchestrator.ts`:**

```typescript
import { memoryService, ContextBundle } from '../memory/service';

// No método chat, antes de chamar LLM:
async chat(messages: OllamaMessage[], options, tools) {
  // Assume que primeiro message tem contact_id no metadata
  const contactId = messages[0]?.metadata?.contact_id as string;
  const userMessage = messages[messages.length - 1]?.content || '';
  
  if (contactId && userMessage) {
    const context = await memoryService.buildContext(contactId, userMessage);
    
    // Injeta system prompt dinâmico
    const enrichedMessages = [
      { role: 'system' as const, content: context.systemPrompt },
      ...messages.filter(m => m.role !== 'system') // Remove system prompts antigos
    ];
    
    // Salva mensagem do usuário
    await memoryService.saveConversationMessage({
      contact_id: contactId,
      role: 'user',
      content: userMessage
    });
    
    // Chama LLM com mensagens enriquecidas
    const response = await this.doChat(enrichedMessages, options, tools);
    
    // Salva resposta do assistant
    await memoryService.saveConversationMessage({
      contact_id: contactId,
      role: 'assistant',
      content: response.message.content,
      metadata: { provider: response.provider, latencyMs: response.latencyMs }
    });
    
    // Extrai memórias em background (non-blocking)
    setImmediate(() => memoryService.extractAndSaveMemories(contactId, enrichedMessages));
    
    return response;
  }
  
  return this.doChat(messages, options, tools);
}
```

---

## 6. Lab Prático: Testando Memória + RAG

**Arquivo: `labs/m5-memory-rag/test-memory.ts`**

```typescript
import { memoryDB } from '../../src/memory/sqlite';
import { memoryService } from '../../src/memory/service';
import { ollama } from '../../src/llm/ollama';

async function main() {
  const contactId = '5511999999999@s.whatsapp.net';
  
  console.log('🧪 Testando MemoryDB...');
  
  // 1. Salva mensagens de conversa
  memoryDB.saveMessage({
    contact_id: contactId,
    role: 'user',
    content: 'Meu nome é João e sou desenvolvedor TypeScript'
  });
  
  memoryDB.saveMessage({
    contact_id: contactId,
    role: 'assistant',
    content: 'Olá João! Legal saber que você trabalha com TypeScript.'
  });
  
  // 2. Salva fatos estruturados
  memoryDB.upsertFact({
    contact_id: contactId,
    key: 'name',
    value: 'João',
    confidence: 1.0,
    source: 'explicit'
  });
  
  memoryDB.upsertFact({
    contact_id: contactId,
    key: 'profession',
    value: 'desenvolvedor TypeScript',
    confidence: 0.9,
    source: 'explicit'
  });
  
  // 3. Salva memória vetorial (RAG)
  const embedding = await ollama.embeddings('Usuário gosta de café preto pela manhã');
  await memoryDB.saveMemory({
    embedding,
    content: 'Usuário gosta de café preto pela manhã',
    contact_id: contactId,
    type: 'preference',
    source: 'user'
  });
  
  // 4. Testa busca RAG
  console.log('\n🔍 Buscando memórias sobre "café"...');
  const queryEmb = await ollama.embeddings('café manhã');
  const results = await memoryDB.searchMemories(contactId, queryEmb, { limit: 3 });
  console.log('Resultados:', results.map(r => `${r.content} (score: ${r.score.toFixed(2)})`));
  
  // 5. Testa MemoryService (contexto completo)
  console.log('\n📦 Construindo contexto...');
  const context = await memoryService.buildContext(contactId, 'Qual meu nome e o que gosto de beber?');
  
  console.log('System Prompt:');
  console.log(context.systemPrompt);
  
  console.log('\nFatos:', context.facts);
  console.log('Memórias relevantes:', context.relevantMemories.length);
  
  // 6. Testa tools de memória
  console.log('\n🛠️ Testando tool remember_fact...');
  const rememberResult = await memoryService.rememberFact(contactId, 'favorite_language', 'TypeScript');
  console.log(rememberResult);
  
  console.log('\n🛠️ Testando tool search_memories...');
  const searchResult = await memoryService.searchMemories(contactId, 'linguagem favorita');
  console.log(searchResult);
  
  console.log('\n✅ Testes concluídos!');
}

main().catch(console.error);
```

**Rodando:**
```bash
cd labs/m5-memory-rag
npm init -y
npm install better-sqlite3
# sqlite-vec requer build nativo - veja nota abaixo
npx tsx test-memory.ts
```

---

## 7. Nota Importante: sqlite-vec no Windows

A extensão `sqlite-vec` requer compilação nativa. Opções:

### Opção A: better-sqlite3-vec (wrapper pronto)
```bash
npm install better-sqlite3-vec
# Já inclui binários pré-compilados para Windows/Linux/Mac
```

### Opção B: Compilar vec0 manualmente
```bash
# Requer Visual Studio Build Tools + Rust
git clone https://github.com/asg017/sqlite-vec
cd sqlite-vec
cargo build --release
# Copia target/release/vec0.dll para pasta do projeto
```

### Opção C: Fallback sem vec0 (apenas busca textual)
```typescript
// Em memoryDB, se !this.vec0Loaded:
async searchMemoriesFallback(contactId: string, query: string, limit = 5) {
  const stmt = this.db.prepare(`
    SELECT content, type, source, created_at
    FROM memories_meta mm
    JOIN memories m ON mm.rowid = m.rowid
    WHERE mm.contact_id = ? AND m.content LIKE ?
    ORDER BY created_at DESC LIMIT ?
  `);
  return stmt.all(contactId, `%${query}%`, limit);
}
```

---

## 8. Checklist do Módulo

- [ ] SQLite + vec0 funcionando (ou fallback textual)
- [ ] Schema criado: conversations, memories, facts
- [ ] Memória curto prazo: últimas 20 msgs por contato
- [ ] Memória longo prazo: embeddings + busca vetorial
- [ ] Fatos estruturados: upsert/get por chave
- [ ] MemoryService monta contexto dinâmico (system prompt + RAG + fatos)
- [ ] Tools `remember_fact` e `search_memories` funcionando
- [ ] Extração automática de memórias da conversa
- [ ] Limpeza automática de mensagens antigas (>50)

---

## Próximo Módulo

→ **M6: Tools - Agenda, Notas, Web, Código** (`07-ferramentas.md`)

Vamos implementar tools reais que o co-piloto pode executar.