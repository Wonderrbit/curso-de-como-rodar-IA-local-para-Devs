# M2 — IA Local com Ollama

> **Objetivo:** Instalar Ollama, escolher modelos otimizados para chat + function calling, criar cliente TypeScript robusto.

---

## 1. Instalação

### Windows
```powershell
# Via winget (recomendado)
winget install Ollama.Ollama

# Ou baixe .exe em https://ollama.com/download
```

### Linux / WSL
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### macOS
```bash
brew install ollama
# Ou baixe .dmg em https://ollama.com/download
```

### Docker (alternativa)
```bash
docker run -d \
  -v ollama:/root/.ollama \
  -p 11434:11434 \
  --name ollama \
  --restart unless-stopped \
  ollama/ollama:latest
```

> **GPU:** Ollama detecta CUDA/Metal/ROCm automaticamente. Para forçar CPU: `OLLAMA_NUM_GPU=0 ollama serve`

---

## 2. Modelos Recomendados (Chat + Tools)

| Modelo | Tamanho | RAM Mín | Velocidade | Function Calling | Uso |
|--------|---------|---------|------------|------------------|-----|
| **llama3.1:8b** | 4.7 GB | 8 GB | ⚡⚡⚡ | ✅ Nativo | **Padrão equilibrado** |
| **llama3.1:8b-instruct-q4_K_M** | 4.0 GB | 6 GB | ⚡⚡⚡⚡ | ✅ Via prompt | Quantizado 4-bit |
| **qwen2.5:7b** | 4.4 GB | 8 GB | ⚡⚡⚡ | ✅ Nativo | Melhor PT-BR |
| **qwen2.5:7b-instruct-q4_K_M** | 3.8 GB | 6 GB | ⚡⚡⚡⚡ | ✅ Via prompt | Leve + PT-BR |
| **nemotron3:8b** | 4.7 GB | 8 GB | ⚡⚡ | ✅ Nativo | Raciocínio forte |
| **phi3.5:3.8b** | 2.2 GB | 4 GB | ⚡⚡⚡⚡⚡ | ⚠️ Limitado | Máquinas fracas |

> **Minha recomendação default:** `llama3.1:8b` (equilíbrio) ou `qwen2.5:7b` (melhor português).

---

## 3. Baixando e Testando

```bash
# Modelo principal (chat + tools nativo)
ollama pull llama3.1:8b

# Alternativo PT-BR
ollama pull qwen2.5:7b

# Para embedding (memória vetorial)
ollama pull nomic-embed-text

# Lista instalados
ollama list

# Teste rápido no terminal
ollama run llama3.1:8b "Responda em 1 frase: qual a capital do Brasil?"
```

---

## 4. Ollama API (Compatível OpenAI)

Endpoints que vamos usar:

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/chat` | POST | Chat completion (streaming) |
| `/api/generate` | POST | Completion simples |
| `/api/embeddings` | POST | Embeddings para RAG |
| `/api/tags` | GET | Modelos instalados |
| `/api/show` | POST | Info do modelo |

**Exemplo chat completion:**
```bash
curl -X POST http://localhost:11434/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.1:8b",
    "messages": [
      {"role": "system", "content": "Você é um assistente útil."},
      {"role": "user", "content": "Olá!"}
    ],
    "stream": false,
    "options": {
      "temperature": 0.7,
      "num_ctx": 4096,
      "num_predict": 1024
    }
  }'
```

---

## 5. Function Calling no Ollama

Ollama suporta **tools nativas** (formato OpenAI) nos modelos `llama3.1`, `nemotron3`, `qwen2.5`.

**Definição de tool:**
```json
{
  "name": "create_note",
  "description": "Cria uma nota com título, conteúdo e tags",
  "parameters": {
    "type": "object",
    "properties": {
      "title": {"type": "string", "description": "Título da nota"},
      "content": {"type": "string", "description": "Conteúdo da nota"},
      "tags": {"type": "array", "items": {"type": "string"}, "description": "Tags separadas por vírgula"}
    },
    "required": ["title", "content"]
  }
}
```

**Chamada com tools:**
```bash
curl -X POST http://localhost:11434/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.1:8b",
    "messages": [
      {"role": "system", "content": "Você tem acesso a ferramentas. Use create_note para salvar notas."},
      {"role": "user", "content": "Salve uma nota: título 'Ideia', conteúdo 'Fazer curso WhatsApp IA', tags 'curso,ia'"}
    ],
    "tools": [{"type": "function", "function": {...}}],  // tool definition acima
    "stream": false
  }'
```

**Resposta esperada (tool call):**
```json
{
  "message": {
    "role": "assistant",
    "content": "",
    "tool_calls": [
      {
        "function": {
          "name": "create_note",
          "arguments": "{\"title\":\"Ideia\",\"content\":\"Fazer curso WhatsApp IA\",\"tags\":[\"curso\",\"ia\"]}"
        }
      }
    ]
  },
  "done": true
}
```

> **Importante:** Após executar a tool, você deve devolver o resultado como mensagem `role: "tool"` para o modelo continuar.

---

## 6. Cliente TypeScript Robusto

**Arquivo: `src/llm/ollama.ts`**

```typescript
import { EventSource } from 'eventsource';

export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface ToolCall {
  function: {
    name: string;
    arguments: string;
  };
  type: 'function';
  id: string;
}

export interface OllamaOptions {
  temperature?: number;
  num_ctx?: number;
  num_predict?: number;
  top_p?: number;
  top_k?: number;
  repeat_penalty?: number;
  stop?: string[];
}

export interface OllamaTool {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export class OllamaClient {
  private baseUrl: string;
  private defaultModel: string;
  private timeoutMs: number;

  constructor(
    baseUrl: string = process.env.OLLAMA_URL || 'http://localhost:11434',
    defaultModel: string = process.env.OLLAMA_MODEL || 'llama3.1:8b',
    timeoutMs: number = parseInt(process.env.OLLAMA_TIMEOUT_MS || '30000')
  ) {
    this.baseUrl = baseUrl;
    this.defaultModel = defaultModel;
    this.timeoutMs = timeoutMs;
  }

  async chat(
    messages: OllamaMessage[],
    options: OllamaOptions = {},
    tools?: OllamaTool[]
  ): Promise<OllamaMessage> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.defaultModel,
          messages,
          stream: false,
          options: {
            temperature: 0.7,
            num_ctx: 4096,
            num_predict: 1024,
            ...options
          },
          tools
        }),
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Ollama HTTP ${response.status}: ${error}`);
      }

      const data = await response.json();
      return data.message as OllamaMessage;

    } catch (error) {
      clearTimeout(timeout);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Ollama timeout (${this.timeoutMs}ms)`);
      }
      throw error;
    }
  }

  // Streaming version for real-time feel
  async *chatStream(
    messages: OllamaMessage[],
    options: OllamaOptions = {},
    tools?: OllamaTool[]
  ): AsyncGenerator<OllamaMessage, void, unknown> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.defaultModel,
        messages,
        stream: true,
        options: { temperature: 0.7, num_ctx: 4096, ...options },
        tools
      })
    });

    if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line);
            if (data.message) yield data.message as OllamaMessage;
            if (data.done) return;
          } catch {
            // Ignore parse errors on partial chunks
          }
        }
      }
    }
  }

  async embeddings(text: string, model: string = 'nomic-embed-text'): Promise<number[]> {
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt: text })
    });

    if (!response.ok) throw new Error(`Embeddings HTTP ${response.status}`);
    const data = await response.json();
    return data.embedding;
  }

  async listModels(): Promise<string[]> {
    const response = await fetch(`${this.baseUrl}/api/tags`);
    const data = await response.json();
    return data.models.map((m: any) => m.name);
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, { 
        signal: AbortSignal.timeout(5000) 
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Singleton para uso fácil
export const ollama = new OllamaClient();
```

---

## 7. Lab Prático: Testando Tools

**Arquivo: `labs/m2-ollama-local/test-tools.ts`**

```typescript
import { ollama, OllamaTool } from '../../src/llm/ollama';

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
  }
];

async function main() {
  console.log('🔍 Verificando Ollama...');
  const healthy = await ollama.healthCheck();
  if (!healthy) {
    console.error('❌ Ollama não responde. Rode: ollama serve');
    process.exit(1);
  }
  console.log('✅ Ollama online');

  const models = await ollama.listModels();
  console.log('📦 Modelos:', models.join(', '));

  console.log('\n🤖 Testando function calling...');
  const messages = [
    { role: 'system' as const, content: 'Você é um assistente que salva notas. Use create_note.' },
    { role: 'user' as const, content: 'Salve: título "Teste Ollama", conteúdo "Function calling funcionando", tags "teste,ollama"' }
  ];

  const response = await ollama.chat(messages, {}, tools);
  console.log('📤 Resposta:', JSON.stringify(response, null, 2));

  if (response.tool_calls?.length) {
    for (const call of response.tool_calls) {
      const args = JSON.parse(call.function.arguments);
      console.log(`\n🔧 Executando tool: ${call.function.name}`);
      console.log('   Args:', args);
      
      // Aqui você chamaria sua função real
      const result = { success: true, id: 'note-123' };
      
      // Devolve resultado para o modelo
      const followUp = await ollama.chat([
        ...messages,
        response,
        { role: 'tool', content: JSON.stringify(result), tool_call_id: call.id }
      ], {}, tools);
      
      console.log('🤖 Resposta final:', followUp.content);
    }
  }
}

main().catch(console.error);
```

**Rodando:**
```bash
cd labs/m2-ollama-local
npm init -y
npm install eventsource  # polyfill para Node
npx tsx test-tools.ts
```

---

## 8. Otimizações de Performance

### `.ollama/config` (ou env vars)
```bash
# Paralelismo (ajuste para sua GPU/CPU)
OLLAMA_NUM_PARALLEL=2          # Quantas requests simultâneas
OLLAMA_MAX_LOADED_MODELS=2     # Modelos na VRAM/RAM ao mesmo tempo
OLLAMA_FLASH_ATTENTION=1       # Atenção otimizada (GPU NVIDIA Ampere+)
OLLAMA_KV_CACHE_TYPE=q4_0      # Quantização cache KV (economiza VRAM)
```

### Context Window
```typescript
// No cliente, aumente conforme necessidade
options: {
  num_ctx: 8192,      // Contexto 8k (padrão 4k)
  num_predict: 2048,  // Resposta max 2k tokens
}
```

> **Trade-off:** Contexto maior = mais RAM/VRAM, mais lento. Para WhatsApp, 4k-8k é suficiente.

---

## 9. Embeddings para RAG (Memória)

```typescript
// Gera embedding para busca semântica
const embedding = await ollama.embeddings(
  'Usuário gosta de café preto pela manhã',
  'nomic-embed-text'  // 384 dimensões, rápido, bom para PT-BR
);
// Retorna: number[384]
```

**Modelos de embedding recomendados:**
| Modelo | Dim | Velocidade | Qualidade PT-BR | Tamanho |
|--------|-----|------------|-----------------|---------|
| `nomic-embed-text` | 384 | ⚡⚡⚡⚡ | Boa | 134 MB |
| `bge-m3` | 1024 | ⚡⚡ | Excelente | 567 MB |
| `mxbai-embed-large` | 1024 | ⚡⚡ | Muito boa | 670 MB |

---

## 10. Checklist do Módulo

- [ ] Ollama instalado e rodando (`ollama serve`)
- [ ] Modelo principal baixado (`llama3.1:8b` ou `qwen2.5:7b`)
- [ ] `ollama run modelo "teste"` funciona no terminal
- [ ] Cliente TypeScript conecta e faz chat
- [ ] Function calling funciona (tool call → executa → devolve → resposta final)
- [ ] Streaming funciona (opcional)
- [ ] Embeddings geram vetor 384 dims
- [ ] Health check retorna true

---

## Próximo Módulo

→ **M3: APIs Gratuitas (OpenRouter/Groq)** (`04-llm-cloud.md`)

Vamos configurar fallbacks na nuvem para quando o local falhar ou estiver lento.