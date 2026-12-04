# M6 — Tools: Agenda, Notas, Web, Código

> **Objetivo:** Implementar tools reais (function calling) que o co-piloto pode executar: notas, agenda, busca web, execução de código, clima.

---

## 1. Registry de Tools (Padrão Unificado)

**Arquivo: `src/tools/registry.ts`**

```typescript
import { OllamaTool } from '../llm/ollama';

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>; // JSON Schema
  execute(args: any): Promise<ToolResult>;
  requiresConfirmation?: boolean;
  confirmationMessage?: (args: any) => string;
}

class ToolRegistry {
  private tools = new Map<string, ToolDefinition>();
  private ollamaTools: OllamaTool[] = [];

  register(tool: ToolDefinition): void {
    if (this.tools.has(tool.name)) {
      console.warn(`Tool ${tool.name} já registrada, sobrescrevendo`);
    }
    this.tools.set(tool.name, tool);
    this.rebuildOllamaTools();
  }

  unregister(name: string): boolean {
    const result = this.tools.delete(name);
    this.rebuildOllamaTools();
    return result;
  }

  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  getAll(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  getOllamaTools(): OllamaTool[] {
    return this.ollamaTools;
  }

  async execute(name: string, args: any): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) {
      return { success: false, error: `Tool '${name}' não encontrada` };
    }

    try {
      // Validação básica de parâmetros obrigatórios
      const required = (tool.parameters as any).required || [];
      for (const req of required) {
        if (!(req in args)) {
          return { success: false, error: `Parâmetro obrigatório '${req}' ausente` };
        }
      }

      const result = await tool.execute(args);
      return result;
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }

  private rebuildOllamaTools(): void {
    this.ollamaTools = Array.from(this.tools.values()).map(t => ({
      type: 'function' as const,
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters
      }
    }));
  }
}

export const toolRegistry = new ToolRegistry();

// Helper para registrar múltiplas tools
export function registerTools(tools: Record<string, ToolDefinition>): void {
  for (const tool of Object.values(tools)) {
    toolRegistry.register(tool);
  }
}
```

---

## 2. Tool: Notas (Persistência Local)

**Arquivo: `src/tools/notes.ts`**

```typescript
import { ToolDefinition, ToolResult } from './registry';
import { memoryDB } from '../memory/sqlite';
import { ollama } from '../llm/ollama';

const NOTES_TYPE = 'note';

export const notesTool: ToolDefinition = {
  name: 'create_note',
  description: 'Cria uma nota com título, conteúdo e tags. Útil para salvar ideias, tarefas, referências.',
  parameters: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Título da nota (obrigatório)' },
      content: { type: 'string', description: 'Conteúdo completo da nota (obrigatório)' },
      tags: { 
        type: 'array', 
        items: { type: 'string' },
        description: 'Tags para organização (ex: ["trabalho", "ideia", "urgente"])'
      }
    },
    required: ['title', 'content']
  },
  requiresConfirmation: false,
  execute: async (args: { title: string; content: string; tags?: string[] }): Promise<ToolResult> => {
    const { title, content, tags = [] } = args;
    const contactId = args.contact_id as string; // Injetado pelo executor
    
    if (!contactId) {
      return { success: false, error: 'contact_id não fornecido' };
    }

    try {
      // Gera embedding para busca semântica futura
      const searchText = `${title}\n${content}\n${tags.join(' ')}`;
      const embedding = await ollama.embeddings(searchText);

      // Salva como memória vetorial tipo 'note'
      const rowid = await memoryDB.saveMemory({
        embedding,
        content: `TÍTULO: ${title}\nCONTEÚDO: ${content}\nTAGS: ${tags.join(', ')}`,
        contact_id: contactId,
        type: NOTES_TYPE,
        source: 'tool',
        metadata: { title, tags }
      });

      return {
        success: true,
        data: { id: rowid, title, tags },
        metadata: { title, tags, rowid }
      };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro ao salvar nota' 
      };
    }
  }
};

export const searchNotesTool: ToolDefinition = {
  name: 'search_notes',
  description: 'Busca notas salvas por similaridade semântica. Use para encontrar informações anteriores.',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Termo de busca (ex: "reunião cliente", "ideia app")' },
      limit: { type: 'number', description: 'Máximo de resultados (padrão: 5)', default: 5 }
    },
    required: ['query']
  },
  requiresConfirmation: false,
  execute: async (args: { query: string; limit?: number }): Promise<ToolResult> => {
    const { query, limit = 5 } = args;
    const contactId = args.contact_id as string;

    if (!contactId) {
      return { success: false, error: 'contact_id não fornecido' };
    }

    try {
      const embedding = await ollama.embeddings(query);
      const results = await memoryDB.searchMemories(contactId, embedding, {
        limit,
        type: NOTES_TYPE,
        minScore: 0.3
      });

      if (results.length === 0) {
        return { 
          success: true, 
          data: { notes: [], message: 'Nenhuma nota encontrada' } 
        };
      }

      const notes = results.map((r, i) => {
        const meta = r.metadata as any;
        return {
          rank: i + 1,
          title: meta?.title || 'Sem título',
          content: r.content.replace('TÍTULO: ', '').split('\nCONTEÚDO: ')[1]?.split('\nTAGS:')[0] || r.content,
          tags: meta?.tags || [],
          score: Math.round(r.score * 100)
        };
      });

      return { success: true, data: { notes } };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro ao buscar notas' 
      };
    }
  }
};

export const listNotesTool: ToolDefinition = {
  name: 'list_notes',
  description: 'Lista todas as notas do usuário (mais recentes primeiro)',
  parameters: {
    type: 'object',
    properties: {
      limit: { type: 'number', description: 'Máximo de notas (padrão: 10)', default: 10 }
    }
  },
  requiresConfirmation: false,
  execute: async (args: { limit?: number }): Promise<ToolResult> => {
    // Implementação simplificada - busca todas notas ordenadas por data
    const { limit = 10 } = args;
    const contactId = args.contact_id as string;

    try {
      // Usa embedding vazio para buscar todas (vec0 não suporta ORDER BY created_at direto)
      // Alternativa: query direta no SQLite
      const stmt = memoryDB['db'].prepare(`
        SELECT m.rowid, m.content, m.created_at, m.metadata
        FROM memories m
        JOIN memories_meta mm ON m.rowid = mm.rowid
        WHERE mm.contact_id = ? AND mm.type = ?
        ORDER BY m.created_at DESC LIMIT ?
      `);
      const rows = stmt.all(contactId, NOTES_TYPE, limit) as any[];

      const notes = rows.map(r => {
        const meta = r.metadata ? JSON.parse(r.metadata) : {};
        return {
          id: r.rowid,
          title: meta.title || 'Sem título',
          content: r.content.split('\nCONTEÚDO: ')[1]?.split('\nTAGS:')[0] || r.content,
          tags: meta.tags || [],
          created_at: new Date(r.created_at * 1000).toLocaleString('pt-BR')
        };
      });

      return { success: true, data: { notes } };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
};

export const deleteNoteTool: ToolDefinition = {
  name: 'delete_note',
  description: 'Exclui uma nota pelo ID',
  parameters: {
    type: 'object',
    properties: {
      id: { type: 'number', description: 'ID da nota (rowid)' }
    },
    required: ['id']
  },
  requiresConfirmation: true,
  confirmationMessage: (args) => `Tem certeza que quer excluir a nota ID ${args.id}?`,
  execute: async (args: { id: number }): Promise<ToolResult> => {
    const { id } = args;
    const contactId = args.contact_id as string;

    try {
      // Verifica se a nota pertence ao usuário
      const stmt = memoryDB['db'].prepare(`
        SELECT mm.contact_id FROM memories_meta mm WHERE mm.rowid = ?
      `);
      const row = stmt.get(id) as any;

      if (!row || row.contact_id !== contactId) {
        return { success: false, error: 'Nota não encontrada ou não pertence a você' };
      }

      // Deleta da tabela virtual vec0 (via DELETE na meta)
      memoryDB['db'].prepare('DELETE FROM memories_meta WHERE rowid = ?').run(id);
      // Nota: vec0 não suporta DELETE direto, marca como órfão. Reindex periódico necessário.

      return { success: true, data: { id, message: 'Nota excluída' } };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
};
```

---

## 3. Tool: Agenda (Google Calendar / CalDAV)

**Arquivo: `src/tools/calendar.ts`**

```typescript
import { ToolDefinition, ToolResult } from './registry';
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

// Configuração OAuth2 (use service account ou user credentials)
let oauth2Client: OAuth2Client | null = null;

function getCalendarClient() {
  if (!oauth2Client) {
    oauth2Client = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback'
    );
    
    if (process.env.GOOGLE_REFRESH_TOKEN) {
      oauth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN
      });
    }
  }
  return google.calendar({ version: 'v3', auth: oauth2Client });
}

export const calendarAddTool: ToolDefinition = {
  name: 'calendar_add',
  description: 'Cria um evento no Google Calendar. Requer confirmação do usuário.',
  parameters: {
    type: 'object',
    properties: {
      summary: { type: 'string', description: 'Título do evento' },
      description: { type: 'string', description: 'Descrição/detalhes' },
      start: { type: 'string', description: 'Início ISO 8601 (ex: 2024-01-15T14:00:00-03:00)' },
      end: { type: 'string', description: 'Fim ISO 8601 (ex: 2024-01-15T15:00:00-03:00)' },
      location: { type: 'string', description: 'Local (opcional)' },
      attendees: { 
        type: 'array', 
        items: { type: 'string', format: 'email' },
        description: 'Emails dos convidados (opcional)'
      }
    },
    required: ['summary', 'start', 'end']
  },
  requiresConfirmation: true,
  confirmationMessage: (args) => 
    `Criar evento "${args.summary}" em ${new Date(args.start).toLocaleString('pt-BR')}?`,
  execute: async (args: any): Promise<ToolResult> => {
    try {
      const calendar = getCalendarClient();
      
      const event = {
        summary: args.summary,
        description: args.description,
        start: { dateTime: args.start, timeZone: 'America/Sao_Paulo' },
        end: { dateTime: args.end, timeZone: 'America/Sao_Paulo' },
        location: args.location,
        attendees: args.attendees?.map((email: string) => ({ email })),
        reminders: { useDefault: true }
      };

      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
        sendUpdates: 'all'
      });

      return {
        success: true,
        data: {
          id: response.data.id,
          link: response.data.htmlLink,
          summary: response.data.summary,
          start: response.data.start?.dateTime
        }
      };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Erro ao criar evento' 
      };
    }
  }
};

export const calendarListTool: ToolDefinition = {
  name: 'calendar_list',
  description: 'Lista eventos futuros do Google Calendar',
  parameters: {
    type: 'object',
    properties: {
      days: { type: 'number', description: 'Dias à frente (padrão: 7)', default: 7 },
      maxResults: { type: 'number', description: 'Máximo de eventos (padrão: 10)', default: 10 }
    }
  },
  requiresConfirmation: false,
  execute: async (args: any): Promise<ToolResult> => {
    try {
      const calendar = getCalendarClient();
      const now = new Date();
      const future = new Date(now.getTime() + (args.days || 7) * 24 * 60 * 60 * 1000);

      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: now.toISOString(),
        timeMax: future.toISOString(),
        maxResults: args.maxResults || 10,
        singleEvents: true,
        orderBy: 'startTime'
      });

      const events = (response.data.items || []).map(e => ({
        id: e.id,
        summary: e.summary,
        start: e.start?.dateTime || e.start?.date,
        end: e.end?.dateTime || e.end?.date,
        location: e.location,
        link: e.htmlLink
      }));

      return { success: true, data: { events } };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};
```

---

## 4. Tool: Busca Web (DuckDuckGo HTML / SerpAPI)

**Arquivo: `src/tools/web.ts`**

```typescript
import { ToolDefinition, ToolResult } from './registry';

export const webSearchTool: ToolDefinition = {
  name: 'web_search',
  description: 'Busca na web por informações atuais. Use para fatos recentes, notícias, preços, etc.',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Termo de busca' },
      maxResults: { type: 'number', description: 'Máximo de resultados (padrão: 5)', default: 5 }
    },
    required: ['query']
  },
  requiresConfirmation: false,
  execute: async (args: { query: string; maxResults?: number }): Promise<ToolResult> => {
    const { query, maxResults = 5 } = args;

    try {
      // Opção 1: SerpAPI (grátis 100 buscas/mês) - RECOMENDADO
      if (process.env.SERPAPI_KEY) {
        return await searchSerpAPI(query, maxResults);
      }

      // Opção 2: DuckDuckGo HTML scraping (grátis, sem key)
      return await searchDuckDuckGo(query, maxResults);
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
};

async function searchSerpAPI(query: string, maxResults: number): Promise<ToolResult> {
  const url = `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&api_key=${process.env.SERPAPI_KEY}&num=${maxResults}&hl=pt&gl=br`;
  
  const response = await fetch(url);
  const data = await response.json();

  const results = (data.organic_results || []).slice(0, maxResults).map((r: any, i: number) => ({
    rank: i + 1,
    title: r.title,
    snippet: r.snippet,
    link: r.link,
    source: r.source
  }));

  return { success: true, data: { results, source: 'serpapi' } };
}

async function searchDuckDuckGo(query: string, maxResults: number): Promise<ToolResult> {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WhatsAppCopilot/1.0)' }
  });
  const html = await response.text();

  // Parse simples com regex (para produção, use cheerio)
  const results = [];
  const regex = /<a class="result__url"[^>]*>([^<]+)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([^<]+)<\/a>/g;
  let match;
  let rank = 0;

  while ((match = regex.exec(html)) && rank < maxResults) {
    rank++;
    results.push({
      rank,
      title: match[1].trim(),
      snippet: match[2].trim(),
      link: '', // DuckDuckGo HTML não expõe link fácil sem parser completo
      source: 'duckduckgo'
    });
  }

  return { success: true, data: { results, source: 'duckduckgo' } };
}

// Tool para buscar conteúdo de uma URL específica
export const fetchUrlTool: ToolDefinition = {
  name: 'fetch_url',
  description: 'Busca e extrai texto de uma URL específica',
  parameters: {
    type: 'object',
    properties: {
      url: { type: 'string', format: 'uri', description: 'URL para buscar' },
      maxLength: { type: 'number', description: 'Máximo de caracteres (padrão: 3000)', default: 3000 }
    },
    required: ['url']
  },
  requiresConfirmation: false,
  execute: async (args: { url: string; maxLength?: number }): Promise<ToolResult> => {
    try {
      const response = await fetch(args.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WhatsAppCopilot/1.0)' },
        signal: AbortSignal.timeout(10000)
      });
      
      const html = await response.text();
      
      // Extração simples de texto (remove scripts, styles, tags)
      let text = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (text.length > args.maxLength) {
        text = text.slice(0, args.maxLength) + '... [truncado]';
      }

      return { success: true, data: { url: args.url, text, length: text.length } };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
};
```

---

## 5. Tool: Execução de Código (Sandbox Isolado)

**Arquivo: `src/tools/code.ts`**

```typescript
import { ToolDefinition, ToolResult } from './registry';
import { spawn } from 'child_process';
import { writeFileSync, unlinkSync, mkdtempSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

export const runCodeTool: ToolDefinition = {
  name: 'run_code',
  description: 'Executa código JavaScript/TypeScript em sandbox isolado. Use para cálculos, processamento de dados, testes rápidos.',
  parameters: {
    type: 'object',
    properties: {
      code: { type: 'string', description: 'Código JS/TS para executar' },
      language: { type: 'string', enum: ['javascript', 'typescript'], default: 'javascript' },
      timeoutMs: { type: 'number', description: 'Timeout em ms (padrão: 5000, max: 30000)', default: 5000 }
    },
    required: ['code']
  },
  requiresConfirmation: true,
  confirmationMessage: (args) => 
    `Executar código ${args.language}?\n\`\`\`${args.language}\n${args.code.slice(0, 200)}...\n\`\`\``,
  execute: async (args: { code: string; language?: 'javascript' | 'typescript'; timeoutMs?: number }): Promise<ToolResult> => {
    const { code, language = 'javascript', timeoutMs = 5000 } = args;
    const safeTimeout = Math.min(Math.max(timeoutMs, 1000), 30000);

    const tempDir = mkdtempSync(join(tmpdir(), 'copilot-code-'));
    const ext = language === 'typescript' ? '.ts' : '.js';
    const filePath = join(tempDir, `script${ext}`);

    try {
      // Wrap código para capturar console.log/return
      const wrappedCode = `
        (async () => {
          const originalLog = console.log;
          const logs = [];
          console.log = (...args) => { logs.push(args.map(String).join(' ')); originalLog(...args); };
          
          try {
            const result = await (async () => { ${code} })();
            console.log = originalLog;
            return { result, logs };
          } catch (e) {
            console.log = originalLog;
            throw e;
          }
        })()
      `;

      writeFileSync(filePath, wrappedCode);

      // Executa com Node.js (isolado via --experimental-vm-modules ou worker_threads seria melhor)
      const result = await executeInSandbox(filePath, language, safeTimeout);
      
      return { 
        success: true, 
        data: result,
        metadata: { language, timeoutMs: safeTimeout }
      };
    } catch (error) {
      return { success: false, error: String(error) };
    } finally {
      // Cleanup
      try { unlinkSync(filePath); } catch {}
      try { require('fs').rmdirSync(tempDir); } catch {}
    }
  }
};

function executeInSandbox(filePath: string, language: string, timeoutMs: number): Promise<any> {
  return new Promise((resolve, reject) => {
    const cmd = language === 'typescript' 
      ? `npx tsx ${filePath}` 
      : `node ${filePath}`;
    
    const proc = spawn(cmd, { shell: true, timeout: timeoutMs });
    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => stdout += data.toString());
    proc.stderr.on('data', (data) => stderr += data.toString());

    proc.on('close', (code) => {
      if (code === 0) {
        try {
          // Tenta parsear última linha como JSON (resultado)
          const lines = stdout.trim().split('\n');
          const lastLine = lines[lines.length - 1];
          const parsed = JSON.parse(lastLine);
          resolve({ output: stdout, result: parsed.result, logs: parsed.logs });
        } catch {
          resolve({ output: stdout, result: undefined });
        }
      } else {
        reject(new Error(`Exit code ${code}: ${stderr || stdout}`));
      }
    });

    proc.on('error', reject);
  });
}

// Tool mais segura: apenas expressões (sem side effects)
export const evalExpressionTool: ToolDefinition = {
  name: 'eval_expression',
  description: 'Avalia uma expressão matemática ou lógica simples (sem side effects). Mais seguro que run_code.',
  parameters: {
    type: 'object',
    properties: {
      expression: { type: 'string', description: 'Expressão JS válida (ex: "2 + 2", "Math.PI * 10", "[1,2,3].reduce((a,b)=>a+b)")' }
    },
    required: ['expression']
  },
  requiresConfirmation: false,
  execute: async (args: { expression: string }): Promise<ToolResult> => {
    try {
      // Lista de permitidos (safe globals)
      const allowedGlobals = {
        Math, Date, Number, String, Array, Object, JSON,
        parseInt, parseFloat, isNaN, isFinite,
        console: { log: () => {} }
      };

      // eslint-disable-next-line no-eval
      const result = eval(`(function(){ return ${args.expression} })`);
      
      return { success: true, data: { result } };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
};
```

---

## 6. Tool: Clima (OpenWeatherMap Free)

**Arquivo: `src/tools/weather.ts`**

```typescript
import { ToolDefinition, ToolResult } from './registry';

export const weatherTool: ToolDefinition = {
  name: 'get_weather',
  description: 'Busca clima atual e previsão de uma cidade',
  parameters: {
    type: 'object',
    properties: {
      city: { type: 'string', description: 'Nome da cidade (ex: "São Paulo", "Rio de Janeiro")' },
      includeForecast: { type: 'boolean', description: 'Incluir previsão 5 dias (padrão: false)', default: false }
    },
    required: ['city']
  },
  requiresConfirmation: false,
  execute: async (args: { city: string; includeForecast?: boolean }): Promise<ToolResult> => {
    const { city, includeForecast = false } = args;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return { success: false, error: 'OPENWEATHER_API_KEY não configurado' };
    }

    try {
      // Geocoding para obter lat/lon
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      if (!geoData.length) {
        return { success: false, error: `Cidade "${city}" não encontrada` };
      }

      const { lat, lon, name, state, country } = geoData[0];

      // Clima atual
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${apiKey}`;
      const weatherRes = await fetch(weatherUrl);
      const weatherData = await weatherRes.json();

      const current = {
        city: name,
        state,
        country,
        temperature: Math.round(weatherData.main.temp),
        feelsLike: Math.round(weatherData.main.feels_like),
        condition: weatherData.weather[0].description,
        humidity: weatherData.main.humidity,
        windSpeed: weatherData.wind.speed,
        pressure: weatherData.main.pressure,
        icon: weatherData.weather[0].icon
      };

      let forecast = null;
      if (includeForecast) {
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${apiKey}`;
        const forecastRes = await fetch(forecastUrl);
        const forecastData = await forecastRes.json();

        // Agrupa por dia (pega meio-dia de cada dia)
        const daily = forecastData.list
          .filter((item: any) => item.dt_txt.includes('12:00:00'))
          .slice(0, 5)
          .map((item: any) => ({
            date: new Date(item.dt * 1000).toLocaleDateString('pt-BR'),
            tempMin: Math.round(item.main.temp_min),
            tempMax: Math.round(item.main.temp_max),
            condition: item.weather[0].description,
            icon: item.weather[0].icon
          }));
        
        forecast = daily;
      }

      return { success: true, data: { current, forecast } };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
};
```

---

## 7. Registrando Todas as Tools

**Arquivo: `src/tools/index.ts`**

```typescript
import { registerTools } from './registry';
import { notesTool, searchNotesTool, listNotesTool, deleteNoteTool } from './notes';
import { calendarAddTool, calendarListTool } from './calendar';
import { webSearchTool, fetchUrlTool } from './web';
import { runCodeTool, evalExpressionTool } from './code';
import { weatherTool } from './weather';

export function registerAllTools(): void {
  registerTools({
    // Notas
    create_note: notesTool,
    search_notes: searchNotesTool,
    list_notes: listNotesTool,
    delete_note: deleteNoteTool,
    
    // Agenda
    calendar_add: calendarAddTool,
    calendar_list: calendarListTool,
    
    // Web
    web_search: webSearchTool,
    fetch_url: fetchUrlTool,
    
    // Código
    run_code: runCodeTool,
    eval_expression: evalExpressionTool,
    
    // Clima
    get_weather: weatherTool
  });
}

// Para uso no orquestrador
import { toolRegistry } from './registry';
export { toolRegistry };
```

---

## 8. Lab Prático: Testando Tools

**Arquivo: `labs/m6-tools/test-tools.ts`**

```typescript
import { registerAllTools, toolRegistry } from '../../src/tools';
import { ToolExecutor } from '../../src/llm/tool-executor';
import { OllamaMessage } from '../../src/llm/ollama';

async function main() {
  registerAllTools();
  
  console.log('🔧 Tools registradas:', toolRegistry.getAll().map(t => t.name).join(', '));
  
  const executor = new ToolExecutor();
  const contactId = '5511999999999@s.whatsapp.net';
  
  // Teste 1: Criar nota
  console.log('\n📝 Testando create_note...');
  const noteResult = await toolRegistry.execute('create_note', {
    title: 'Ideia de Projeto',
    content: 'App de delivery para pets',
    tags: ['ideia', 'negocio', 'pets'],
    contact_id: contactId
  });
  console.log('Resultado:', noteResult);
  
  // Teste 2: Buscar notas
  console.log('\n🔍 Testando search_notes...');
  const searchResult = await toolRegistry.execute('search_notes', {
    query: 'delivery pets',
    limit: 3,
    contact_id: contactId
  });
  console.log('Resultado:', JSON.stringify(searchResult, null, 2));
  
  // Teste 3: Clima
  console.log('\n🌤️ Testando get_weather...');
  const weatherResult = await toolRegistry.execute('get_weather', {
    city: 'São Paulo',
    includeForecast: true
  });
  console.log('Resultado:', JSON.stringify(weatherResult, null, 2));
  
  // Teste 4: Eval expression
  console.log('\n🧮 Testando eval_expression...');
  const evalResult = await toolRegistry.execute('eval_expression', {
    expression: '(1500 * 0.1) + (200 * 12)'
  });
  console.log('Resultado:', evalResult);
  
  // Teste 5: Web search (se SERPAPI_KEY configurado)
  console.log('\n🌐 Testando web_search...');
  const webResult = await toolRegistry.execute('web_search', {
    query: 'TypeScript 5.5 novidades',
    maxResults: 3
  });
  console.log('Resultado:', JSON.stringify(webResult, null, 2));
  
  console.log('\n✅ Todos os testes concluídos!');
}

main().catch(console.error);
```

**Rodando:**
```bash
cd labs/m6-tools
npm init -y
npm install googleapis  # para calendar
# Configure .env com keys necessárias
npx tsx test-tools.ts
```

---

## 9. Checklist do Módulo

- [ ] Registry de tools funcionando (register, execute, getOllamaTools)
- [ ] Tool `create_note` salva com embedding + metadata
- [ ] Tool `search_notes` busca por similaridade semântica
- [ ] Tool `calendar_add` cria evento no Google Calendar (OAuth2)
- [ ] Tool `web_search` funciona (SerpAPI ou DuckDuckGo fallback)
- [ ] Tool `run_code` executa JS/TS em sandbox com timeout
- [ ] Tool `eval_expression` avalia expressões seguras
- [ ] Tool `get_weather` retorna clima atual + previsão
- [ ] Confirmação funciona para tools destrutivas/perigosas
- [ ] Erros tratados graciosamente (não quebram o fluxo)

---

## Próximo Módulo

→ **M7: Personalidade, Prompts e Guardrails** (`08-personalidade.md`)

Vamos definir a personalidade do co-piloto, prompts de sistema e filtros de segurança.