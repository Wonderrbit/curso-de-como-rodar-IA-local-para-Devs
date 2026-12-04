# M1 — Evolution API do Zero

> **Objetivo:** Subir a Evolution API localmente, criar instância, conectar WhatsApp e receber webhooks.

---

## 1. Subindo com Docker (1 comando)

```bash
# Cria rede para comunicação entre containers
docker network create evolution-net

# Sobe Evolution API + PostgreSQL + Redis
docker compose -f docker-compose.evolution.yml up -d
```

**Arquivo: `docker-compose.evolution.yml`**

```yaml
version: '3.8'

services:
  evolution-api:
    image: atendai/evolution-api:v2.1.0
    container_name: evolution-api
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      - SERVER_URL=http://localhost:8080
      - AUTHENTICATION_API_KEY=${EVOLUTION_API_KEY:-minha-chave-secreta-123}
      - DATABASE_CONNECTION_URI=postgresql://postgres:postgres@postgres:5432/evolution
      - REDIS_URI=redis://redis:6379
      - LOG_LEVEL=INFO
      - CORS_ORIGIN=*
      - SERVER_TYPE=http
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - evolution-net
    volumes:
      - evolution-media:/app/media
      - evolution-instances:/app/instances

  postgres:
    image: postgres:16-alpine
    container_name: evolution-postgres
    restart: unless-stopped
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=evolution
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - evolution-net
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: evolution-redis
    restart: unless-stopped
    networks:
      - evolution-net
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  # Opcional: Painel admin visual
  evolution-manager:
    image: atendai/evolution-manager:v1.0.0
    container_name: evolution-manager
    restart: unless-stopped
    ports:
      - "8081:80"
    environment:
      - EVOLUTION_API_URL=http://evolution-api:8080
      - EVOLUTION_API_KEY=${EVOLUTION_API_KEY:-minha-chave-secreta-123}
    depends_on:
      - evolution-api
    networks:
      - evolution-net

volumes:
  postgres-data:
  evolution-media:
  evolution-instances:

networks:
  evolution-net:
    external: true
```

> **Dica Windows:** Use `docker compose` (v2, plugin) não `docker-compose` (v1, deprecated).

---

## 2. Verificando se Subiu

```bash
# Health check
curl http://localhost:8080/health

# Deve retornar:
# {"status":"OK","version":"2.1.0","timestamp":"..."}
```

**Painel Web (opcional):**
- Abra `http://localhost:8081`
- Login: `admin` / `admin` (padrão, mude em produção)

---

## 3. Criando Instância via API

```bash
# Variáveis (ajuste no seu .env)
export EVOLUTION_API_URL=http://localhost:8080
export EVOLUTION_API_KEY=minha-chave-secreta-123
export INSTANCE_NAME=copiloto

# 1. Criar instância
curl -X POST "$EVOLUTION_API_URL/instance/create" \
  -H "apikey: $EVOLUTION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "'$INSTANCE_NAME'",
    "qrcode": true,
    "integration": "WHATSAPP-BAILEYS",
    "webhook": "'$WEBHOOK_URL'",
    "webhook_by_events": true,
    "events": ["MESSAGES_UPSERT", "CONNECTION_UPDATE", "QRCODE_UPDATED"]
  }'
```

**Resposta esperada:**
```json
{
  "instance": {
    "instanceName": "copiloto",
    "status": "connecting",
    ...
  },
  "qrcode": {
    "base64": "iVBORw0KGgoAAAANSUhEUg...",
    "code": "2@...",
    "pairingCode": "123-456"
  }
}
```

---

## 4. Conectando WhatsApp (QR Code)

### Opção A: QR Code no Terminal (rápido)

```bash
# Salva QR como imagem e abre
curl -s -X GET "$EVOLUTION_API_URL/instance/connect/$INSTANCE_NAME" \
  -H "apikey: $EVOLUTION_API_KEY" \
  | jq -r '.qrcode.base64' \
  | base64 -d > qrcode.png && start qrcode.png
```

> **Windows:** `start qrcode.png` abre no visualizador padrão.  
> **Linux/Mac:** `xdg-open qrcode.png` ou `open qrcode.png`

### Opção B: Pairing Code (sem câmera)

```bash
# Gera código de pareamento (válido por 10 min)
curl -X POST "$EVOLUTION_API_URL/instance/pairing/$INSTANCE_NAME" \
  -H "apikey: $EVOLUTION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "5511999999999"}'  # Seu número com DDI+DDD

# Resposta: {"code": "ABC-DEF"}
```

**No WhatsApp:** Configurações → Aparelhos conectados → Conectar aparelho → Digite o código.

---

## 5. Testando Webhook Local (ngrok)

Para desenvolvimento local, exponha sua porta 3000:

```bash
# Instala ngrok (se não tem)
# Windows: choco install ngrok
# Mac: brew install ngrok
# Linux: snap install ngrok

# Expõe porta 3000 (onde seu servidor Node vai rodar)
ngrok http 3000

# Copie a URL HTTPS gerada (ex: https://abc123.ngrok-free.app)
# Configure webhook na Evolution:
export WEBHOOK_URL=https://abc123.ngrok-free.app/webhook

curl -X POST "$EVOLUTION_API_URL/webhook/set/$INSTANCE_NAME" \
  -H "apikey: $EVOLUTION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "'$WEBHOOK_URL'",
    "webhook_by_events": true,
    "events": ["MESSAGES_UPSERT", "CONNECTION_UPDATE"]
  }'
```

---

## 6. Estrutura do Webhook (o que seu servidor recebe)

```typescript
// Tipos principais (src/evolution/types.ts)
interface EvolutionWebhookPayload {
  event: 'MESSAGES_UPSERT' | 'CONNECTION_UPDATE' | 'QRCODE_UPDATED';
  instance: string;
  data: MessageData | ConnectionData | QRCodeData;
  destination: string;
  date_time: string;
  sender: string;
  server_url: string;
  apikey: string;
}

interface MessageData {
  key: {
    remoteJid: string;      // "5511999999999@s.whatsapp.net"
    fromMe: boolean;        // true = você enviou
    id: string;             // ID único da mensagem
    participant?: string;   // Em grupos: quem enviou
  };
  message: {
    conversation?: string;  // Texto simples
    extendedTextMessage?: { // Resposta/menção
      text: string;
      contextInfo: { ... }
    };
    imageMessage?: { ... };
    audioMessage?: { ... };
    documentMessage?: { ... };
    // ... outros tipos
  };
  messageTimestamp: number;
  pushName: string;         // Nome do contato
  broadcast: boolean;
}
```

---

## 7. Lab Prático: Recebendo Primeira Mensagem

**Arquivo: `labs/m1-evolution-setup/test-webhook.ts`**

```typescript
import express from 'express';
import { request } from 'http';

const app = express();
app.use(express.json());

app.post('/webhook', (req, res) => {
  const payload = req.body;
  
  console.log('🔔 Webhook recebido:', payload.event);
  console.log('📱 Instância:', payload.instance);
  
  if (payload.event === 'MESSAGES_UPSERT') {
    const msg = payload.data;
    const texto = msg.message?.conversation 
      || msg.message?.extendedTextMessage?.text 
      || '[mídia]';
    
    console.log(`💬 ${msg.pushName} (${msg.key.remoteJid}): ${texto}`);
    
    // TODO: Aqui você chama seu orquestrador LLM
  }
  
  res.status(200).json({ received: true });
});

app.listen(3000, () => {
  console.log('🚀 Servidor webhook rodando em http://localhost:3000');
  console.log('📝 Configure ngrok e aponte para /webhook');
});
```

**Rodando:**
```bash
cd labs/m1-evolution-setup
npm init -y
npm install express
npx tsx test-webhook.ts
# Em outro terminal: ngrok http 3000
# Configure webhook na Evolution (passo 5)
# Mande msg no WhatsApp → veja no console
```

---

## 8. Enviando Mensagem (Teste Saída)

```bash
curl -X POST "$EVOLUTION_API_URL/message/sendText/$INSTANCE_NAME" \
  -H "apikey: $EVOLUTION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "number": "5511999999999",
    "text": "🤖 Co-piloto online! Evolution API funcionando.",
    "delay": 1000
  }'
```

---

## 9. Checklist do Módulo

- [ ] Docker compose subiu sem erros (`docker ps` mostra 3 containers)
- [ ] Health check responde `{"status":"OK"}`
- [ ] Instância criada via API
- [ ] QR Code gerado e escaneado (ou pairing code)
- [ ] Status da instância: `open` (conectado)
- [ ] ngrok rodando e webhook configurado
- [ ] Mandou msg no WhatsApp → apareceu no console do lab
- [ ] Enviou msg via API → chegou no WhatsApp

---

## Troubleshooting Rápido

| Problema | Solução |
|----------|---------|
| Container `evolution-api` reinicia | `docker logs evolution-api` → verifique PostgreSQL/Redis healthcheck |
| QR code não gera | Instância já conectada? Delete e recrie: `DELETE /instance/delete/{name}` |
| Webhook não chega | ngrok rodando? URL HTTPS correta? `webhook_by_events: true`? |
| "Invalid API Key" | Confira `AUTHENTICATION_API_KEY` no docker-compose = header `apikey` |
| Mensagem não envia | Número no formato `5511999999999` (DDI+DDD+num, sem +, sem -) |

---

## Próximo Módulo

→ **M2: IA Local com Ollama** (`03-llm-local.md`)

Vamos instalar Ollama, baixar modelos otimizados e criar cliente TypeScript.