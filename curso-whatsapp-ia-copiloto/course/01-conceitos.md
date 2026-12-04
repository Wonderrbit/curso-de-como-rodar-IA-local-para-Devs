# M0 — Arquitetura do Co-piloto WhatsApp

> **Objetivo:** Entender o fluxo completo, decisões de design e como cada módulo se encaixa.

---

## Visão Geral do Fluxo

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  WhatsApp   │────▶│ Evolution API│────▶│  Seu Servidor   │
│  (Usuário)  │◀────│  (Webhook)   │◀────│  (Node.js/TS)   │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                   │
                    ┌──────────────────────────────┼──────────────┐
                    ▼                              ▼              ▼
            ┌───────────────┐             ┌───────────────┐ ┌──────────┐
            │  Orquestrador │             │   Memória     │ │  Tools   │
            │  (Router LLM) │────────────▶│  (SQLite+Vec) │ │ (Agenda, │
            └───────┬───────┘             └───────────────┘ │  Web,    │
                    │                                       │  Código) │
        ┌───────────┴───────────┐                           └──────────┘
        ▼                       ▼
┌───────────────┐       ┌───────────────┐
│  Ollama       │       │  OpenRouter   │
│  (Local)      │       │  / Groq       │
│  Padrão       │       │  (Fallback)   │
└───────────────┘       └───────────────┘
```

---

## Decisões de Design Chave

### 1. Evolution API vs Outras

| Critério | Evolution API | WhatsApp Business API | WPPConnect/Puppeteer |
|----------|---------------|----------------------|---------------------|
| **Custo** | Grátis (self-host) | Grátis (1000 conv/mês) | Grátis |
| **Estabilidade** | Alta (oficial BAILEYS) | Oficial Meta | Média (pode quebrar) |
| **Multi-instância** | Nativo | Complexo | Manual |
| **Webhook** | Nativo + retry | Nativo | Manual |
| **Manutenção** | Baixa | Média | Alta |
| **Recomendação** | ✅ **Escolha do curso** | Para empresas | Evitar em prod |

> **Por que Evolution:** É um wrapper robusto sobre **Baileys** (lib oficial não-oficial mais usada), com painel admin, webhook nativo, QR code no navegador, e roda em Docker com 1 comando.

---

### 2. Local-First com Fallback Cloud

```typescript
// Pseudocódigo do orquestrador
async function generateResponse(messages: Message[]): Promise<string> {
  // 1. Tenta local (Ollama)
  try {
    return await ollama.chat(messages, { timeout: 30000 });
  } catch (e) {
    console.warn('Local falhou, indo para cloud:', e.message);
  }

  // 2. Fallback: OpenRouter (gratuito)
  try {
    return await openrouter.chat(messages, { model: 'meta-llama/llama-3.1-8b-instruct:free' });
  } catch (e) {
    console.warn('OpenRouter falhou, tentando Groq:', e.message);
  }

  // 3. Último recurso: Groq (rápido, grátis)
  return await groq.chat(messages, { model: 'llama-3.1-8b-instant' });
}
```

**Vantagens:**
- ✅ Privacidade por padrão (dados não saem da máquina)
- ✅ Custo zero garantido
- ✅ Resiliência: se um cai, outro assume
- ✅ Latência baixa local (GPU) vs velocidade cloud (Groq)

---

### 3. Memória Híbrida: Curto + Longo Prazo

| Tipo | Armazenamento | TTL | Uso |
|------|---------------|-----|-----|
| **Contexto imediato** | Array em memória (servidor) | Sessão | Últimas 20 msgs |
| **Curto prazo** | SQLite (tabela `messages`) | 30 dias | Histórico por contato |
| **Longo prazo (RAG)** | SQLite + `vec0` (extensão vetorial) | Indefinido | Preferências, fatos, docs |

```sql
-- Exemplo: tabela de memórias vetoriais
CREATE VIRTUAL TABLE memories USING vec0(
  embedding float[384],  -- all-MiniLM-L6-v2
  content text,
  contact_id text,
  type text,             -- 'preference' | 'fact' | 'document'
  created_at integer
);
```

---

### 4. Tools (Function Calling) — Padrão Unificado

Todas as tools seguem a mesma interface:

```typescript
interface Tool {
  name: string;
  description: string;        // Para o LLM decidir quando usar
  parameters: JSONSchema;     // Validação de entrada
  execute(args: any): Promise<ToolResult>;
  requiresConfirmation?: boolean;  // Para ações destrutivas
}
```

**Tools planejadas:**

| Tool | Descrição | Confirmação |
|------|-----------|-------------|
| `create_note` | Salva nota com tags | Não |
| `search_notes` | Busca semântica (RAG) | Não |
| `calendar_add` | Cria evento no Google Cal/CalDAV | Sim |
| `web_search` | DuckDuckGo/SerpAPI | Não |
| `run_code` | Executa JS/TS sandbox (isolado) | Sim |
| `get_weather` | OpenWeatherMap gratuito | Não |
| `remember_fact` | Grava na memória vetorial | Não |

---

## Arquivos do Projeto (Estrutura Final)

```
whatsapp-copilot/
├── src/
│   ├── index.ts              # Entry point
│   ├── config.ts             # Env + validação (Zod)
│   ├── evolution/
│   │   ├── client.ts         # Wrapper Evolution API
│   │   ├── webhook.ts        # Recebe mensagens
│   │   └── types.ts          # Tipos webhook
│   ├── llm/
│   │   ├── orchestrator.ts   # Router local→cloud
│   │   ├── ollama.ts         # Cliente Ollama
│   │   ├── openrouter.ts     # Cliente OpenRouter
│   │   └── groq.ts           # Cliente Groq
│   ├── memory/
│   │   ├── sqlite.ts         # Conexão + migrações
│   │   ├── vector.ts         # vec0 operations
│   │   └── rag.ts            # Busca semântica
│   ├── tools/
│   │   ├── registry.ts       # Registro + execução
│   │   ├── notes.ts
│   │   ├── calendar.ts
│   │   ├── web.ts
│   │   ├── code.ts
│   │   └── weather.ts
│   ├── personality/
│   │   ├── systemPrompt.ts   # Prompt base + variáveis
│   │   └── guardrails.ts     # Filtros de segurança
│   └── utils/
│       ├── logger.ts         # Pino estruturado
│       └── helpers.ts
├── labs/                     # Scripts de teste isolados
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── package.json
└── tsconfig.json
```

---

## Variáveis de Ambiente (.env)

```bash
# Evolution API
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=sua-chave-secreta
EVOLUTION_INSTANCE_NAME=copiloto
WEBHOOK_URL=https://seu-dominio.railway.app/webhook

# LLM Local (Ollama)
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b
OLLAMA_TIMEOUT_MS=30000

# LLM Cloud (Fallback)
OPENROUTER_API_KEY=sk-or-xxxx
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
GROQ_API_KEY=gsk_xxxx
GROQ_MODEL=llama-3.1-8b-instant

# Memória
DB_PATH=./data/copilot.sqlite
EMBEDDING_MODEL=all-MiniLM-L6-v2

# Tools
GOOGLE_CALENDAR_CREDENTIALS=./creds/google.json
WEATHER_API_KEY=xxxx
SERPAPI_KEY=xxxx

# App
NODE_ENV=development
LOG_LEVEL=info
PORT=3000
```

---

## Checklist do Módulo

- [ ] Entendi o fluxo WhatsApp → Evolution → Meu Servidor → LLM
- [ ] Sei por que Evolution API foi escolhida
- [ ] Entendi a estratégia Local-First + Fallback
- [ ] Visualizei a estrutura de pastas final
- [ ] Copiei o `.env.example` para `.env` (preencher depois)

---

## Próximo Módulo

→ **M1: Evolution API do Zero** (`02-evolution-api.md`)

Vamos subir a Evolution API com Docker, criar instância, conectar WhatsApp e testar webhook.