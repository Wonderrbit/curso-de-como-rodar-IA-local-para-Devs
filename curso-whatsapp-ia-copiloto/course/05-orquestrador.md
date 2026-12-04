# M4 — Orquestrador: Local → Cloud Fallback

> **Objetivo:** Criar o roteador inteligente que tenta Ollama primeiro, cai para OpenRouter/Groq se falhar ou timeout.

---

## 1. Estratégia de Roteamento

```
┌─────────────────────────────────────────────────────────────┐
│                    ORQUESTRADOR LLM                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Mensagem do usuário                                       │
│        │                                                    │
│        ▼                                                    │
│   ┌─────────┐                                               │
│   │ Ollama  │──OK──▶ Resposta                              │
│   │ (Local) │                                               │
│   └────┬────┘                                               │
│        │ Falha/Timeout                                      │
│        ▼                                                    │
│   ┌──────────────┐                                          │
│   │  OpenRouter  │──OK──▶ Resposta                          │
│   │  (Cloud 1)   │                                          │
│   └──────┬───────┘                                          │
│          │ Falha                                            │
│          ▼                                                  │
│   ┌──────────────┐                                          │
│   │    Groq      │──OK──▶ Resposta                          │
│   │  (Cloud 2)   │                                          │
│   └──────────────┘                                          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Regras de decisão:**
| Condição | Ação |
|----------|------|
| Ollama responde < 30s | ✅ Usa local |
| Ollama timeout (>30s) | ☁️ Tenta OpenRouter |
| Ollama erro (modelo não carregado, OOM) | ☁️ Tenta OpenRouter |
| OpenRouter rate limit / erro | ☁️ Tenta Groq |
| Groq falha | ❌ Erro pro usuário + log |

---

## 2. Orquestrador TypeScript

**Arquivo: `src/llm/orchestrator.ts`**

```typescript
import { ollama, OllamaMessage, OllamaTool, OllamaOptions } from './ollama';
import { cloudLLM } from './cloud';
import { logger } from '../utils/logger';

export interface OrchestratorOptions extends OllamaOptions {
  localTimeoutMs?: number;
  preferLocal?: boolean;
  logAttempts?: boolean;
}

export interface LLMResponse {
  message: OllamaMessage;
  provider: 'ollama' | 'openrouter' | 'groq';
  latencyMs: number;
  fallbackUsed: boolean;
}

export class LLMOrchestrator {
  private defaultOptions: Required<OrchestratorOptions>;

  constructor(options: OrchestratorOptions = {}) {
    this.defaultOptions = {
      temperature: options.temperature ?? 0.7,
      num_ctx: options.num_ctx ?? 4096,
      num_predict: options.num_predict ?? 1024,
      localTimeoutMs: options.localTimeoutMs ?? 30000,
      preferLocal: options.preferLocal ?? true,
      logAttempts: options.logAttempts ?? true
    };
  }

  async chat(
    messages: OllamaMessage[],
    options: OrchestratorOptions = {},
    tools?: OllamaTool[]
  ): Promise<LLMResponse> {
    const opts = { ...this.defaultOptions, ...options };
    const startTime = Date.now();

    // 1. Tenta Ollama (Local)
    if (opts.preferLocal) {
      try {
        const localStart = Date.now();
        const message = await this.withTimeout(
          ollama.chat(messages, opts, tools),
          opts.localTimeoutMs
        );
        
        const latency = Date.now() - localStart;
        if (opts.logAttempts) {
          logger.info('✅ Ollama respondeu', { latencyMs: latency, model: process.env.OLLAMA_MODEL });
        }
        
        return {
          message,
          provider: 'ollama',
          latencyMs: latency,
          fallbackUsed: false
        };
      } catch (error) {
        const latency = Date.now() - startTime;
        if (opts.logAttempts) {
          logger.warn('⚠️ Ollama falhou, tentando cloud', { 
            error: error instanceof Error ? error.message : error,
            latencyMs: latency
          });
        }
        // Continua para cloud
      }
    }

    // 2. Tenta Cloud (OpenRouter → Groq)
    const cloudStart = Date.now();
    try {
      const message = await cloudLLM.chat(messages, opts, tools);
      const latency = Date.now() - cloudStart;
      
      if (opts.logAttempts) {
        logger.info('☁️ Cloud respondeu', { latencyMs: latency });
      }
      
      return {
        message,
        provider: 'cloud',
        latencyMs: latency,
        fallbackUsed: true
      };
    } catch (error) {
      const totalLatency = Date.now() - startTime;
      logger.error('❌ Todos provedores falharam', { 
        error: error instanceof Error ? error.message : error,
        totalLatencyMs: totalLatency
      });
      throw new Error(`LLM indisponível: ${error instanceof Error ? error.message : error}`);
    }
  }

  // Streaming version - tenta local primeiro, se falha tenta cloud
  async *chatStream(
    messages: OllamaMessage[],
    options: OrchestratorOptions = {},
    tools?: OllamaTool[]
  ): AsyncGenerator<OllamaMessage, LLMResponse, unknown> {
    const opts = { ...this.defaultOptions, ...options };
    const startTime = Date.now();
    let localFailed = false;

    // Tenta streaming local
    if (opts.preferLocal) {
      try {
        let localLatency = 0;
        const localStart = Date.now();
        
        for await (const chunk of ollama.chatStream(messages, opts, tools)) {
          localLatency = Date.now() - localStart;
          yield chunk;
        }
        
        if (opts.logAttempts) {
          logger.info('✅ Ollama streaming completo', { latencyMs: localLatency });
        }
        
        return {
          message: { role: 'assistant', content: '' }, // Já enviado via yield
          provider: 'ollama',
          latencyMs: localLatency,
          fallbackUsed: false
        };
      } catch (error) {
        localFailed = true;
        if (opts.logAttempts) {
          logger.warn('⚠️ Ollama streaming falhou, tentando cloud', { 
            error: error instanceof Error ? error.message : error 
          });
        }
      }
    }

    // Fallback cloud streaming
    const cloudStart = Date.now();
    try {
      for await (const chunk of cloudLLM.chatStream(messages, opts, tools)) {
        yield chunk;
      }
      
      const cloudLatency = Date.now() - cloudStart;
      if (opts.logAttempts) {
        logger.info('☁️ Cloud streaming completo', { latencyMs: cloudLatency });
      }
      
      return {
        message: { role: 'assistant', content: '' },
        provider: 'cloud',
        latencyMs: cloudLatency,
        fallbackUsed: true
      };
    } catch (error) {
      const totalLatency = Date.now() - startTime;
      logger.error('❌ Streaming falhou em todos provedores', { 
        error: error instanceof Error ? error.message : error,
        totalLatencyMs: totalLatency
      });
      throw error;
    }
  }

  private async withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error(`Timeout ${ms}ms`)), ms)
      )
    ]);
  }

  // Health check de todos provedores
  async healthCheck(): Promise<{ ollama: boolean; openrouter: boolean; groq: boolean }> {
    const [ollamaHealth, ...cloudHealth] = await Promise.allSettled([
      ollama.healthCheck(),
      // Cloud health check via providers list
      Promise.resolve(cloudLLM.getAvailableProviders().length > 0)
    ]);

    return {
      ollama: ollamaHealth.status === 'fulfilled' && ollamaHealth.value,
      openrouter: cloudLLM.getAvailableProviders().includes('openrouter'),
      groq: cloudLLM.getAvailableProviders().includes('groq')
    };
  }
}

export const orchestrator = new LLMOrchestrator();
```

---

## 3. Integração com Tools (Function Calling Unificado)

O orquestrador deve **executar tools** independentemente do provedor:

**Arquivo: `src/llm/tool-executor.ts`**

```typescript
import { OllamaMessage, OllamaTool } from './ollama';
import { orchestrator, LLMResponse } from './orchestrator';
import { toolRegistry, ToolResult } from '../tools/registry';

export interface ToolExecutionResult {
  response: LLMResponse;
  toolResults: ToolResult[];
  finalMessage: OllamaMessage;
}

export class ToolExecutor {
  async executeWithTools(
    messages: OllamaMessage[],
    tools: OllamaTool[],
    options: Parameters<typeof orchestrator.chat>[1] = {}
  ): Promise<ToolExecutionResult> {
    const toolResults: ToolResult[] = [];
    let currentMessages = [...messages];
    let response: LLMResponse;
    let iterations = 0;
    const maxIterations = 5; // Evita loop infinito

    while (iterations < maxIterations) {
      iterations++;
      
      // Chama LLM (com orquestrador automático)
      response = await orchestrator.chat(currentMessages, options, tools);
      
      // Se não há tool calls, terminou
      if (!response.message.tool_calls?.length) {
        return {
          response,
          toolResults,
          finalMessage: response.message
        };
      }

      // Executa cada tool call
      for (const toolCall of response.message.tool_calls) {
        try {
          const args = JSON.parse(toolCall.function.arguments);
          const result = await toolRegistry.execute(toolCall.function.name, args);
          toolResults.push(result);

          // Adiciona resultado ao histórico
          currentMessages.push({
            role: 'tool',
            content: JSON.stringify(result),
            tool_call_id: toolCall.id,
            name: toolCall.function.name
          });
        } catch (error) {
          const errorResult: ToolResult = {
            success: false,
            error: error instanceof Error ? error.message : 'Erro desconhecido'
          };
          toolResults.push(errorResult);

          currentMessages.push({
            role: 'tool',
            content: JSON.stringify(errorResult),
            tool_call_id: toolCall.id,
            name: toolCall.function.name
          });
        }
      }

      // Adiciona a resposta do assistant com tool_calls ao histórico
      currentMessages.push(response.message);
    }

    throw new Error('Máximo de iterações de tools atingido');
  }

  // Versão streaming (mais complexa - executa tools após stream completo)
  async *executeWithToolsStream(
    messages: OllamaMessage[],
    tools: OllamaTool[],
    options: Parameters<typeof orchestrator.chat>[1] = {}
  ): AsyncGenerator<OllamaMessage, ToolExecutionResult, unknown> {
    const toolResults: ToolResult[] = [];
    let currentMessages = [...messages];
    let finalResponse: LLMResponse | null = null;
    let iterations = 0;
    const maxIterations = 5;

    while (iterations < maxIterations) {
      iterations++;
      let accumulatedMessage: OllamaMessage = { role: 'assistant', content: '' };
      let hasToolCalls = false;

      // Stream da resposta
      for await (const chunk of orchestrator.chatStream(currentMessages, options, tools)) {
        accumulatedMessage.content += chunk.content || '';
        
        if (chunk.tool_calls?.length) {
          accumulatedMessage.tool_calls = chunk.tool_calls;
          hasToolCalls = true;
        }
        
        yield chunk; // Repassa chunk para UI
      }

      finalResponse = {
        message: accumulatedMessage,
        provider: 'unknown',
        latencyMs: 0,
        fallbackUsed: false
      } as LLMResponse;

      if (!hasToolCalls) {
        // Terminou sem tools
        return {
          response: finalResponse,
          toolResults,
          finalMessage: accumulatedMessage
        };
      }

      // Executa tools
      for (const toolCall of accumulatedMessage.tool_calls!) {
        try {
          const args = JSON.parse(toolCall.function.arguments);
          const result = await toolRegistry.execute(toolCall.function.name, args);
          toolResults.push(result);

          currentMessages.push({
            role: 'tool',
            content: JSON.stringify(result),
            tool_call_id: toolCall.id,
            name: toolCall.function.name
          });
        } catch (error) {
          const errorResult: ToolResult = {
            success: false,
            error: error instanceof Error ? error.message : 'Erro desconhecido'
          };
          toolResults.push(errorResult);

          currentMessages.push({
            role: 'tool',
            content: JSON.stringify(errorResult),
            tool_call_id: toolCall.id,
            name: toolCall.function.name
          });
        }
      }

      currentMessages.push(accumulatedMessage);
    }

    throw new Error('Máximo de iterações de tools atingido');
  }
}

export const toolExecutor = new ToolExecutor();
```

---

## 4. Configuração via Environment

```bash
# Orquestrador
ORCHESTRATOR_LOCAL_TIMEOUT_MS=30000    # 30s timeout local
ORCHESTRATOR_PREFER_LOCAL=true         # Sempre tenta local primeiro
ORCHESTRATOR_LOG_ATTEMPTS=true         # Loga tentativas

# Modelos (já definidos nos módulos anteriores)
OLLAMA_MODEL=llama3.1:8b
OLLAMA_URL=http://localhost:11434

OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
GROQ_MODEL=llama-3.1-8b-instant
```

---

## 5. Lab Prático: Testando Orquestrador Completo

**Arquivo: `labs/m4-orchestrator/test-orchestrator.ts`**

```typescript
import { orchestrator } from '../../src/llm/orchestrator';
import { toolExecutor } from '../../src/llm/tool-executor';
import { OllamaTool } from '../../src/llm/ollama';
import { registerTools } from '../../src/tools/registry';
import { notesTool } from '../../src/tools/notes';
import { weatherTool } from '../../src/tools/weather';

const tools: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'create_note',
      description: 'Cria uma nota com título, conteúdo e tags',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } }
        },
        required: ['title', 'content']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: 'Busca clima atual de uma cidade',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string' }
        },
        required: ['city']
      }
    }
  }
];

// Mock tools para teste
const mockTools = {
  create_note: async (args: any) => ({ success: true, id: 'note-' + Date.now(), ...args }),
  get_weather: async (args: any) => ({ temp: 25, condition: 'Sol', humidity: 60, city: args.city })
};

// Registra tools mock
registerTools(mockTools);

async function main() {
  console.log('🏥 Health check...');
  const health = await orchestrator.healthCheck();
  console.log('   Ollama:', health.ollama ? '✅' : '❌');
  console.log('   OpenRouter:', health.openrouter ? '✅' : '❌');
  console.log('   Groq:', health.groq ? '✅' : '❌');

  const messages = [
    { role: 'system' as const, content: 'Você é um assistente útil com ferramentas.' },
    { role: 'user' as const, content: 'Crie uma nota: título "Teste Orquestrador", conteúdo "Fallback funcionando", tags "teste,orquestrador"' }
  ];

  console.log('\n🤖 Testando chat com tools (orquestrador)...');
  try {
    const result = await toolExecutor.executeWithTools(messages, tools);
    
    console.log('\n📊 Resultado:');
    console.log('   Provider:', result.response.provider);
    console.log('   Latência:', result.response.latencyMs + 'ms');
    console.log('   Fallback usado:', result.response.fallbackUsed ? 'Sim ☁️' : 'Não 🔒');
    console.log('   Tools executadas:', result.toolResults.length);
    console.log('   Resposta final:', result.finalMessage.content);
  } catch (error) {
    console.error('❌ Erro:', error);
  }

  // Teste streaming
  console.log('\n🌊 Testando streaming...');
  try {
    for await (const chunk of orchestrator.chatStream(messages, {}, tools)) {
      process.stdout.write(chunk.content || '');
    }
    console.log('\n✅ Streaming completo');
  } catch (error) {
    console.error('❌ Streaming erro:', error);
  }
}

main();
```

**Rodando:**
```bash
cd labs/m4-orchestrator
npm init -y
# Configure .env com keys
npx tsx test-orchestrator.ts
```

---

## 6. Métricas e Observabilidade

```typescript
// Adicione ao orquestrador para métricas
interface OrchestratorMetrics {
  totalRequests: number;
  localSuccess: number;
  cloudFallback: number;
  totalFailures: number;
  avgLocalLatency: number;
  avgCloudLatency: number;
}

// Exponha via endpoint /metrics (Prometheus) ou logs estruturados
```

---

## 7. Checklist do Módulo

- [ ] Orquestrador tenta Ollama primeiro
- [ ] Timeout local configurável (padrão 30s)
- [ ] Fallback automático para OpenRouter
- [ ] Fallback secundário para Groq
- [ ] Tools funcionam independentemente do provedor
- [ ] Streaming funciona (local + cloud fallback)
- [ ] Health check de todos provedores
- [ ] Logs estruturados para debug
- [ ] Métricas básicas coletadas

---

## Próximo Módulo

→ **M5: Contexto, Memória e RAG Leve** (`06-contexto-memoria.md`)

Vamos implementar memória de curto/longo prazo com SQLite + busca vetorial (vec0).