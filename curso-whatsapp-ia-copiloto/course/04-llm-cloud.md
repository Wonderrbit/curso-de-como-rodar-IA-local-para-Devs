# M3 — APIs Gratuitas: OpenRouter + Groq

> **Objetivo:** Configurar fallbacks na nuvem (grátis) para quando Ollama falhar, estiver lento ou sem GPU.

---

## 1. OpenRouter — "Roteador de Modelos Grátis"

### Por que OpenRouter?
- **Dezenas de modelos gratuitos** (Llama, Gemma, Qwen, Mistral, etc.)
- **Uma API key** para todos
- **Formato OpenAI-compatível** (mesmo cliente)
- **Roteamento automático** entre provedores
- **Grátis generoso**: ~50-100 req/min, 1M tokens/dia

### Modelos Gratuitos Recomendados (Dez/2024)

| Modelo | ID OpenRouter | Contexto | Velocidade | Pt-Br | Tools |
|--------|---------------|----------|------------|-------|-------|
| **Llama 3.1 8B Instruct** | `meta-llama/llama-3.1-8b-instruct:free` | 128k | ⚡⚡⚡ | Boa | ✅ |
| **Gemma 2 9B** | `google/gemma-2-9b-it:free` | 8k | ⚡⚡⚡⚡ | Ok | ✅ |
| **Qwen 2.5 7B** | `qwen/qwen-2.5-7b-instruct:free` | 32k | ⚡⚡⚡ | **Excelente** | ✅ |
| **Mistral Nemo 12B** | `mistralai/mistral-nemo:free` | 128k | ⚡⚡ | Boa | ✅ |
| **Phi-3.5 Mini** | `microsoft/phi-3.5-mini-instruct:free` | 128k | ⚡⚡⚡⚡⚡ | Ok | ⚠️ |

> **Dica:** Use `:free` no final do ID. Sem `:free` = pago.

### Pegando API Key

1. Acesse https://openrouter.ai/settings/keys
2. Crie chave: "WhatsApp Copilot"
3. Copie: `sk-or-v1-xxxxxxxxxxxxx`

### Configurando no .env
```bash
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
```

---

## 2. Groq — Inferência Ultra-Rápida

### Por que Groq?
- **Hardware LPU** = tokens/segundo absurdos (300-500+ tok/s)
- **Tier gratuito generoso**: 14.400 req/dia, 6.000 tokens/min
- **Modelos abertos** (Llama, Gemma, Mixtral, Qwen)
- **Latência baixíssima** — ideal para fallback "rápido"

### Modelos Gratuitos Groq

| Modelo | ID Groq | Contexto | Velocidade | Tools |
|--------|---------|----------|------------|-------|
| **Llama 3.1 8B Instant** | `llama-3.1-8b-instant` | 128k | ⚡⚡⚡⚡⚡ | ✅ |
| **Gemma 2 9B** | `gemma2-9b-it` | 8k | ⚡⚡⚡⚡ | ✅ |
| **Mixtral 8x7B** | `mixtral-8x7b-32768` | 32k | ⚡⚡⚡ | ✅ |

### Pegando API Key

1. Acesse https://console.groq.com/keys
2. Crie API Key
3. Copie: `gsk_xxxxxxxxxxxxx`

### Configurando no .env
```bash
GROQ_API_KEY=gsk_xxxxx
GROQ_MODEL=llama-3.1-8b-instant
GROQ_BASE_URL=https://api.groq.com/openai/v1
```

---

## 3. Cliente Unificado (OpenAI SDK)

Como ambos são **OpenAI-compatíveis**, usamos o SDK oficial:

```bash
npm install openai
```

**Arquivo: `src/llm/cloud.ts`**

```typescript
import OpenAI from 'openai';
import { OllamaMessage, OllamaTool } from './ollama';

export interface CloudProvider {
  name: 'openrouter' | 'groq';
  client: OpenAI;
  model: string;
  maxTokens: number;
}

export class CloudLLMClient {
  private providers: CloudProvider[] = [];
  private currentIndex = 0;

  constructor() {
    this.initProviders();
  }

  private initProviders() {
    // OpenRouter (prioridade 1 - mais modelos grátis)
    if (process.env.OPENROUTER_API_KEY) {
      this.providers.push({
        name: 'openrouter',
        client: new OpenAI({
          apiKey: process.env.OPENROUTER_API_KEY,
          baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
          defaultHeaders: {
            'HTTP-Referer': 'https://github.com/seu-usuario/whatsapp-copilot',
            'X-Title': 'WhatsApp Copilot'
          }
        }),
        model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.1-8b-instruct:free',
        maxTokens: 2048
      });
    }

    // Groq (prioridade 2 - velocidade)
    if (process.env.GROQ_API_KEY) {
      this.providers.push({
        name: 'groq',
        client: new OpenAI({
          apiKey: process.env.GROQ_API_KEY,
          baseURL: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1'
        }),
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        maxTokens: 2048
      });
    }

    if (this.providers.length === 0) {
      console.warn('⚠️ Nenhum provedor cloud configurado (OPENROUTER_API_KEY ou GROQ_API_KEY)');
    } else {
      console.log(`☁️ Provedores cloud: ${this.providers.map(p => p.name).join(', ')}`);
    }
  }

  // Converte mensagens Ollama → OpenAI format
  private convertMessages(messages: OllamaMessage[]): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {
    return messages.map(msg => {
      const base: OpenAI.Chat.Completions.ChatCompletionMessageParam = {
        role: msg.role,
        content: msg.content
      };

      if (msg.role === 'tool' && msg.tool_call_id) {
        return { ...base, role: 'tool', tool_call_id: msg.tool_call_id };
      }

      if (msg.tool_calls?.length) {
        return {
          ...base,
          role: 'assistant',
          tool_calls: msg.tool_calls.map(tc => ({
            id: tc.id,
            type: 'function' as const,
            function: {
              name: tc.function.name,
              arguments: tc.function.arguments
            }
          }))
        };
      }

      return base;
    });
  }

  // Converte tools Ollama → OpenAI format
  private convertTools(tools?: OllamaTool[]): OpenAI.Chat.Completions.ChatCompletionTool[] | undefined {
    return tools?.map(t => ({
      type: 'function' as const,
      function: {
        name: t.function.name,
        description: t.function.description,
        parameters: t.function.parameters
      }
    }));
  }

  async chat(
    messages: OllamaMessage[],
    options: { temperature?: number; maxTokens?: number } = {},
    tools?: OllamaTool[]
  ): Promise<OllamaMessage> {
    if (this.providers.length === 0) {
      throw new Error('Nenhum provedor cloud disponível');
    }

    let lastError: Error | null = null;

    // Tenta cada provedor em ordem
    for (let i = 0; i < this.providers.length; i++) {
      const provider = this.providers[(this.currentIndex + i) % this.providers.length];
      
      try {
        console.log(`☁️ Tentando ${provider.name} (${provider.model})...`);
        
        const completion = await provider.client.chat.completions.create({
          model: provider.model,
          messages: this.convertMessages(messages),
          tools: this.convertTools(tools),
          tool_choice: tools?.length ? 'auto' : 'none',
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? provider.maxTokens,
          stream: false
        });

        const choice = completion.choices[0];
        const message = choice.message;

        // Rotaciona para próximo provedor na próxima chamada (load balance)
        this.currentIndex = (this.currentIndex + i + 1) % this.providers.length;

        return this.convertOpenAIMessage(message);

      } catch (error) {
        lastError = error as Error;
        console.warn(`⚠️ ${provider.name} falhou:`, error instanceof Error ? error.message : error);
        continue;
      }
    }

    throw new Error(`Todos provedores cloud falharam. Último: ${lastError?.message}`);
  }

  // Streaming version
  async *chatStream(
    messages: OllamaMessage[],
    options: { temperature?: number; maxTokens?: number } = {},
    tools?: OllamaTool[]
  ): AsyncGenerator<OllamaMessage, void, unknown> {
    // Usa primeiro provedor disponível para streaming
    const provider = this.providers[0];
    if (!provider) throw new Error('Sem provedor cloud');

    const stream = await provider.client.chat.completions.create({
      model: provider.model,
      messages: this.convertMessages(messages),
      tools: this.convertTools(tools),
      tool_choice: tools?.length ? 'auto' : 'none',
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? provider.maxTokens,
      stream: true
    });

    let accumulatedContent = '';
    let accumulatedToolCalls: OpenAI.Chat.Completions.ChatCompletionMessageToolCall[] = [];

    for await (const chunk of stream) {
      const choice = chunk.choices[0];
      if (!choice.delta) continue;

      if (choice.delta.content) {
        accumulatedContent += choice.delta.content;
        yield { role: 'assistant', content: choice.delta.content };
      }

      if (choice.delta.tool_calls) {
        for (const tc of choice.delta.tool_calls) {
          const index = tc.index ?? 0;
          if (!accumulatedToolCalls[index]) {
            accumulatedToolCalls[index] = { id: '', type: 'function', function: { name: '', arguments: '' } };
          }
          if (tc.id) accumulatedToolCalls[index].id = tc.id;
          if (tc.function?.name) accumulatedToolCalls[index].function.name += tc.function.name;
          if (tc.function?.arguments) accumulatedToolCalls[index].function.arguments += tc.function.arguments;
        }
      }

      if (choice.finish_reason) {
        // Yield final message with tool_calls if any
        if (accumulatedToolCalls.length > 0) {
          yield {
            role: 'assistant',
            content: accumulatedContent,
            tool_calls: accumulatedToolCalls.map(tc => ({
              id: tc.id,
              type: 'function' as const,
              function: { name: tc.function.name, arguments: tc.function.arguments }
            }))
          };
        }
        return;
      }
    }
  }

  private convertOpenAIMessage(msg: OpenAI.Chat.Completions.ChatCompletionMessage): OllamaMessage {
    const result: OllamaMessage = {
      role: msg.role as 'assistant',
      content: msg.content || ''
    };

    if (msg.tool_calls?.length) {
      result.tool_calls = msg.tool_calls.map(tc => ({
        id: tc.id,
        type: 'function' as const,
        function: {
          name: tc.function.name,
          arguments: tc.function.arguments
        }
      }));
    }

    return result;
  }

  getAvailableProviders(): string[] {
    return this.providers.map(p => p.name);
  }
}

export const cloudLLM = new CloudLLMClient();
```

---

## 4. Lab Prático: Testando Fallback Cloud

**Arquivo: `labs/m3-openrouter-groq/test-cloud.ts`**

```typescript
import { cloudLLM } from '../../src/llm/cloud';
import { OllamaTool } from '../../src/llm/ollama';

const tools: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: 'Busca clima atual de uma cidade',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: 'Nome da cidade' }
        },
        required: ['city']
      }
    }
  }
];

async function main() {
  console.log('☁️ Provedores disponíveis:', cloudLLM.getAvailableProviders());
  
  if (cloudLLM.getAvailableProviders().length === 0) {
    console.log('⚠️ Configure OPENROUTER_API_KEY ou GROQ_API_KEY no .env');
    return;
  }

  const messages = [
    { role: 'system' as const, content: 'Você é um assistente com acesso a ferramentas.' },
    { role: 'user' as const, content: 'Qual o clima em São Paulo agora?' }
  ];

  console.log('\n🤖 Testando chat com tools...');
  try {
    const response = await cloudLLM.chat(messages, {}, tools);
    console.log('📤 Resposta:', JSON.stringify(response, null, 2));

    if (response.tool_calls?.length) {
      for (const call of response.tool_calls) {
        console.log(`\n🔧 Tool call: ${call.function.name}`, JSON.parse(call.function.arguments));
        // Simula execução
        const result = { temp: 24, condition: 'Ensolarado', humidity: 65 };
        
        const followUp = await cloudLLM.chat([
          ...messages,
          response,
          { role: 'tool', content: JSON.stringify(result), tool_call_id: call.id }
        ], {}, tools);
        
        console.log('🤖 Resposta final:', followUp.content);
      }
    }
  } catch (error) {
    console.error('❌ Erro:', error);
  }
}

main();
```

**Rodando:**
```bash
cd labs/m3-openrouter-groq
npm init -y
npm install openai
# Configure .env com OPENROUTER_API_KEY e/ou GROQ_API_KEY
npx tsx test-cloud.ts
```

---

## 5. Comparativo: Quando Usar Cada Um

| Cenário | Melhor Escolha | Por que |
|---------|----------------|---------|
| **Dia a dia, privacidade** | Ollama (Local) | Dados não saem, custo zero, offline |
| **Ollama travou / sem GPU** | OpenRouter | Mais modelos grátis, contexto maior |
| **Resposta instantânea crítica** | Groq | 300+ tok/s, latência ~50ms |
| **Modelo específico (ex: Qwen PT-BR)** | OpenRouter | Tem `qwen/qwen-2.5-7b-instruct:free` |
| **Contexto muito longo (100k+)** | OpenRouter (Llama 3.1 128k) | Groq max 32k na free tier |
| **Function calling complexo** | OpenRouter (Llama 3.1) / Groq | Ambos suportam bem |

---

## 6. Rate Limits & Boas Práticas

### OpenRouter (Free Tier)
- **Requests/min**: ~50-100 (não documentado oficialmente)
- **Tokens/dia**: ~1M
- **Concorrência**: 1-2 requests simultâneos
- **Headers obrigatórios**: `HTTP-Referer`, `X-Title`

### Groq (Free Tier)
- **Requests/dia**: 14.400
- **Tokens/min**: 6.000 (input + output)
- **Concorrência**: 1 request por vez
- **Modelos**: Rotacionam, podem mudar

### Implementando Backoff Exponencial

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      const isRateLimit = error instanceof Error && 
        (error.message.includes('429') || error.message.includes('rate limit'));
      
      if (!isRateLimit) throw error;
      
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
      console.warn(`⏳ Rate limit, aguardando ${delay}ms...`);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error('Max retries exceeded');
}

// Uso:
const response = await withRetry(() => cloudLLM.chat(messages));
```

---

## 7. Checklist do Módulo

- [ ] Conta OpenRouter criada + API key no `.env`
- [ ] Conta Groq criada + API key no `.env` (opcional)
- [ ] Cliente cloud conecta e lista provedores
- [ ] Chat simples funciona (OpenRouter e/ou Groq)
- [ ] Function calling funciona (tool call → executa → resposta)
- [ ] Streaming funciona (opcional)
- [ ] Backoff exponencial implementado para rate limits

---

## Próximo Módulo

→ **M4: Orquestrador Local → Cloud Fallback** (`05-orquestrador.md`)

Vamos criar o roteador inteligente que tenta local primeiro, cai para cloud se falhar.