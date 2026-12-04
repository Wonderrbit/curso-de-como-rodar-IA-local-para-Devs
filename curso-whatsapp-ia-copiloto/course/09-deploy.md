# M8 — Deploy Gratuito: Railway, Fly.io, VPS

> **Objetivo:** Colocar o co-piloto em produção com deploy gratuito, HTTPS automático, logs, monitoramento e restart automático.

---

## 1. Opções de Deploy Gratuito

| Plataforma | Gratuito | HTTPS | Logs | Restart Auto | Limitações | Ideal Para |
|------------|----------|-------|------|--------------|------------|------------|
| **Railway** | $5/mês crédito | ✅ | ✅ | ✅ | 500h/mês, 1GB RAM | **Recomendado** - fácil, generoso |
| **Fly.io** | 3 VMs shared-cpu | ✅ | ✅ | ✅ | 160GB-mês, 256MB RAM | Apps globais, edge |
| **Render** | 750h/mês | ✅ | ✅ | ✅ | Spin down após 15min inativo | Simples, hobby |
| **VPS Própria** | ~R$ 20-40/mês | Manual | Manual | Manual | Controle total | Produção séria |
| **Oracle Cloud** | Always Free (4 ARM) | Manual | Manual | Manual | Complexo, uptime variável | Custo zero absoluto |

> **Recomendação do curso:** **Railway** para começar (DX excelente, $5 crédito mensal = ~720h = 24/7 grátis). Fly.io como alternativa.

---

## 2. Preparação para Produção

### Dockerfile Otimizado

**Arquivo: `Dockerfile`**

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install deps first (cache layer)
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS runner
WORKDIR /app

# Non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy built app
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package.json ./

# Data directory for SQLite
RUN mkdir -p /app/data && chown nodejs:nodejs /app/data

USER nodejs

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "dist/index.js"]
```

### .dockerignore

```
node_modules
dist
.git
.gitignore
README.md
.env
.env.*
*.log
logs
data
*.sqlite
coverage
.nyc_output
.vscode
.idea
Dockerfile
docker-compose*.yml
labs
course
templates
```

### docker-compose.prod.yml

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: whatsapp-copilot
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DB_PATH=/app/data/copilot.sqlite
      - LOG_LEVEL=info
    env_file:
      - .env.production
    volumes:
      - copilot-data:/app/data
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 10s
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

volumes:
  copilot-data:
```

---

## 3. Deploy no Railway (Recomendado)

### Passo a Passo

1. **Crie conta** em https://railway.app (login com GitHub)
2. **New Project** → **Deploy from GitHub repo**
3. **Selecione seu repo** → **Deploy Now**
4. Railway detecta `Dockerfile` automaticamente

### Configurar Variáveis no Railway

No painel do projeto → **Variables** → **Add**:

```bash
NODE_ENV=production
PORT=3000
DB_PATH=/app/data/copilot.sqlite
LOG_LEVEL=info

# Evolution API (apontando para sua instância)
EVOLUTION_API_URL=https://sua-evolution.railway.app
EVOLUTION_API_KEY=sua-chave-secreta
EVOLUTION_INSTANCE_NAME=copiloto
WEBHOOK_URL=https://seu-projeto.railway.app/webhook

# Ollama (se rodar local, use tunnel - ver abaixo)
OLLAMA_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3.1:8b
OLLAMA_TIMEOUT_MS=30000

# Cloud Fallback
OPENROUTER_API_KEY=sk-or-xxxx
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
GROQ_API_KEY=gsk_xxxx
GROQ_MODEL=llama-3.1-8b-instant

# Tools
OPENWEATHER_API_KEY=xxxx
SERPAPI_KEY=xxxx
GOOGLE_CLIENT_ID=xxxx
GOOGLE_CLIENT_SECRET=xxxx
GOOGLE_REFRESH_TOKEN=xxxx
```

### Ollama no Railway? 

**Não recomendado** (RAM limitada). Opções:

| Opção | Como Fazer | Prós | Contras |
|-------|------------|------|---------|
| **Tunnel local** | `ngrok http 11434` → use URL no `OLLAMA_URL` | GPU local, custo zero | Precisa PC ligado |
| **Ollama no Railway** | Service separado com GPU (pago) | Tudo na nuvem | Caro ($$$) |
| **RunPod / Vast.ai** | GPU cloud barato ($0.20/h) | GPU real, pay-per-use | Config extra |
| **Só Cloud** | Desliga Ollama, usa só OpenRouter/Groq | Simples, grátis | Sem privacidade local |

> **Dica do curso:** Use **tunnel local (ngrok/Cloudflare Tunnel)** para Ollama + Railway para app. Melhor dos dois mundos.

---

## 4. Deploy no Fly.io (Alternativa)

```bash
# Instala flyctl
# Windows: scoop install flyctl
# Mac: brew install flyctl
# Linux: curl -L https://fly.io/install.sh | sh

fly auth login
fly launch --dockerfile Dockerfile --name whatsapp-copilot

# Configura secrets
fly secrets set NODE_ENV=production \
  EVOLUTION_API_URL=https://sua-evolution.fly.dev \
  EVOLUTION_API_KEY=xxx \
  WEBHOOK_URL=https://whatsapp-copilot.fly.dev/webhook \
  OLLAMA_URL=http://host.docker.internal:11434 \
  OPENROUTER_API_KEY=xxx \
  GROQ_API_KEY=xxx \
  # ... outras vars

# Deploy
fly deploy

# Scale para 0 quando inativo (economiza)
fly scale count 0 --app whatsapp-copilot
# Para ativar: fly scale count 1
```

---

## 5. Evolution API em Produção

### Opção A: Mesmo Railway (Service Separado)

No Railway: **New Service** → **Docker Image** → `atendai/evolution-api:v2.1.0`

Variáveis:
```bash
SERVER_URL=https://evolution-sua-app.railway.app
AUTHENTICATION_API_KEY=sua-chave-forte
DATABASE_CONNECTION_URI=postgresql://... (Railway Postgres)
REDIS_URI=redis://... (Railway Redis)
```

### Opção B: Evolution API no Fly.io

```bash
fly launch --image atendai/evolution-api:v2.1.0 --name evolution-api
fly secrets set SERVER_URL=https://evolution-api.fly.dev AUTHENTICATION_API_KEY=xxx
fly postgres create --name evolution-db
fly redis create --name evolution-redis
```

### Opção C: VPS Própria (Recomendado para produção real)

```bash
# Na VPS (Ubuntu 22.04)
docker network create evolution-net
docker compose -f docker-compose.evolution.yml up -d

# Nginx reverse proxy + SSL (Certbot)
sudo apt install nginx certbot python3-certbot-nginx
sudo certbot --nginx -d evolution.seudominio.com
```

---

## 6. Webhook Público (ngrok → Cloudflare Tunnel)

### ngrok (Desenvolvimento)
```bash
ngrok http 3000
# Copia URL https://xxx.ngrok-free.app
# Atualiza WEBHOOK_URL no Railway/Evolution
```

### Cloudflare Tunnel (Produção Gratuita)

```bash
# Instala cloudflared
# Windows: scoop install cloudflared
# Mac: brew install cloudflared

# Login
cloudflared tunnel login

# Cria túnel
cloudflared tunnel create whatsapp-copilot

# Configura DNS (subdomínio)
cloudflared tunnel route dns whatsapp-copilot copiloto.seudominio.com

# Roda túnel (aponta para localhost:3000)
cloudflared tunnel run --url http://localhost:3000 whatsapp-copilot

# Em produção, roda como service/systemd
```

**Vantagens Cloudflare Tunnel:**
- ✅ Grátis (sem limite de banda)
- ✅ DDoS protection
- ✅ WAF básico
- ✅ Domínio próprio
- ✅ Funciona atrás de NAT/CGNAT

---

## 7. Monitoramento e Logs

### Health Check Endpoint

**Arquivo: `src/index.ts` (adicionar)**

```typescript
import express from 'express';

const app = express();
app.use(express.json());

// Health check para Railway/Fly
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// Métricas básicas (Prometheus format)
app.get('/metrics', (req, res) => {
  const mem = process.memoryUsage();
  res.set('Content-Type', 'text/plain');
  res.send(`
# HELP nodejs_memory_heap_used_bytes Heap used
# TYPE nodejs_memory_heap_used_bytes gauge
nodejs_memory_heap_used_bytes ${mem.heapUsed}
# HELP nodejs_uptime_seconds Uptime
# TYPE nodejs_uptime_seconds counter
nodejs_uptime_seconds ${process.uptime()}
  `);
});

// Webhook Evolution
app.post('/webhook', webhookHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
```

### Logs Estruturados (Pino)

**Arquivo: `src/utils/logger.ts`**

```typescript import pino from 'pino';

const isProd = process.env.NODE_ENV === 'production';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: isProd ? undefined : {
    target: 'pino-pretty',
    options: { colorize: true, translateTime: 'HH:MM:ss', ignore: 'pid,hostname' }
  },
  redact: {
    paths: [
      '*.apiKey',
      '*.api_key',
      '*.password',
      '*.token',
      '*.secret',
      'req.headers.authorization',
      'req.headers.cookie'
    ],
    censor: '[REDACTED]'
  },
  base: {
    service: 'whatsapp-copilot',
    version: process.env.npm_package_version
  }
});

// Helper para logs de request
export function logRequest(req: any, res: any, next: any) {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({ 
      method: req.method,
      url: req.url,
      status: res.statusCode,
      latencyMs: Date.now() - start,
      ip: req.ip
    }, 'HTTP Request');
  });
  next();
}
```

---

## 8. Backup e Recuperação

### Backup Automático do SQLite

**Arquivo: `scripts/backup.sh`**

```bash
#!/bin/bash
# Rode via cron: 0 3 * * * /app/scripts/backup.sh

BACKUP_DIR="/app/backups"
DB_PATH="/app/data/copilot.sqlite"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/copilot_${DATE}.sqlite"

mkdir -p "$BACKUP_DIR"

# Backup consistente (SQLite online backup)
sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"

# Comprime
gzip "$BACKUP_FILE"

# Mantém últimos 7 dias
find "$BACKUP_DIR" -name "copilot_*.sqlite.gz" -mtime +7 -delete

echo "Backup salvo: ${BACKUP_FILE}.gz"
```

**No Dockerfile, adicione:**
```dockerfile
RUN apk add --no-cache sqlite
COPY scripts/backup.sh /app/scripts/backup.sh
RUN chmod +x /app/scripts/backup.sh
```

### Restore

```bash
# Para restaurar:
gunzip -c copilot_20240115_030000.sqlite.gz > /app/data/copilot.sqlite
# Reinicia container
```

---

## 9. Checklist de Produção

- [ ] Dockerfile multi-stage otimizado (<100MB)
- [ ] Health check `/health` respondendo 200
- [ ] Variáveis de ambiente no Railway/Fly (não no código)
- [ ] Evolution API rodando separada com SSL
- [ ] Webhook público via Cloudflare Tunnel (produção) ou ngrok (dev)
- [ ] Ollama acessível via tunnel local OU só cloud fallback
- [ ] Logs estruturados (Pino) com redação de segredos
- [ ] Métricas `/metrics` expostas
- [ ] Backup automático do SQLite (cron daily)
- [ ] Restart automático configurado (`restart: unless-stopped`)
- [ ] Testado: deploy → webhook → mensagem → resposta

---

## 10. Troubleshooting Comum

| Problema | Solução |
|----------|---------|
| **Railway: "No Dockerfile found"** | Verifique se `Dockerfile` está na raiz do repo |
| **Health check falha** | Porta errada? `PORT` env var = 3000? `EXPOSE 3000`? |
| **Webhook não chega** | Evolution API aponta para URL pública correta? Cloudflare Tunnel rodando? |
| **Ollama connection refused** | `OLLAMA_URL` aponta para tunnel ngrok (`host.docker.internal` não funciona no Railway) |
| **SQLite "database is locked"** | WAL mode ativado? `PRAGMA journal_mode=WAL;` |
| **Memória cheia no Railway** | Reduza `num_ctx` no Ollama, use modelos menores, ou migre para Fly.io |
| **Certificado SSL** | Cloudflare Tunnel cuida automaticamente. Railway/Fly também. |

---

## Próximo Módulo

→ **M9: Projeto Final - Co-piloto Completo** (`10-projeto-final.md`)

Vamos integrar tudo: Evolution + Orquestrador + Memória + Tools + Personalidade + Deploy.