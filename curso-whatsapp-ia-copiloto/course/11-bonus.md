# Bônus — Cola de Bolso, Prompts Prontos, Troubleshooting

> **Referência rápida** para uso diário após concluir o curso.

---

## 1. Setup Essencial em 10 Passos

```bash
# 1. Clone o projeto
git clone <seu-repo> whatsapp-copilot && cd whatsapp-copilot

# 2. Configure ambiente
cp .env.example .env
# Edite .env com suas keys (EVOLUTION_API_KEY, OPENROUTER_API_KEY, etc.)

# 3. Suba Evolution API + Postgres + Redis
docker compose -f templates/docker-compose.evolution.yml up -d

# 4. Instale Ollama e modelo
# Windows: winget install Ollama.Ollama
# Linux/Mac: curl -fsSL https://ollama.com/install.sh | sh
ollama pull llama3.1:8b
# ou: ollama pull qwen2.5:7b  # melhor PT-BR

# 5. Instale dependências do projeto
npm install

# 6. Configure ngrok (dev) ou Cloudflare Tunnel (prod)
ngrok http 3000
# Copie URL https://xxx.ngrok-free.app → cole no .env como WEBHOOK_URL

# 7. Crie instância Evolution + conecte WhatsApp
curl -X POST "http://localhost:8080/instance/create" \
  -H "apikey: $EVOLUTION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"instanceName":"copiloto","qrcode":true,"integration":"WHATSAPP-BAILEYS","webhook":"'$WEBHOOK_URL'","webhook_by_events":true,"events":["MESSAGES_UPSERT","CONNECTION_UPDATE"]}'

# 8. Escaneie QR Code no terminal
curl -s "http://localhost:8080/instance/connect/copiloto" -H "apikey: $EVOLUTION_API_KEY" | jq -r '.qrcode.base64' | base64 -d > qr.png && start qr.png

# 9. Rode em desenvolvimento
npm run dev

# 10. Teste: mande "Oi" no WhatsApp → veja logs no terminal
```

---

## 2. Comandos Úteis (Terminal)

### Evolution API
```bash
# Health check
curl http://localhost:8080/health

# Listar instâncias
curl -H "apikey: $EVOLUTION_API_KEY" http://localhost:8080/instance/fetchInstances

# Status da instância
curl -H "apikey: $EVOLUTION_API_KEY" http://localhost:8080/instance/connectionState/copiloto

# Enviar mensagem teste
curl -X POST "http://localhost:8080/message/sendText/copiloto" \
  -H "apikey: $EVOLUTION_API_KEY" -H "Content-Type: application/json" \
  -d '{"number":"5511999999999","text":"Teste do co-piloto! 🤖"}'

# Reconectar (se caiu)
curl -X POST "http://localhost:8080/instance/connect/copiloto" -H "apikey: $EVOLUTION_API_KEY"

# Deletar instância
curl -X DELETE "http://localhost:8080/instance/delete/copiloto" -H "apikey: $EVOLUTION_API_KEY"
```

### Ollama
```bash
# Listar modelos
ollama list

# Rodar modelo interativo
ollama run llama3.1:8b

# Ver detalhes do modelo
ollama show llama3.1:8b

# Parar modelo (libera RAM/VRAM)
ollama stop llama3.1:8b

# Pull modelo quantizado menor
ollama pull qwen2.5:7b-instruct-q4_K_M

# Ver uso de GPU
watch -n 1 nvidia-smi  # Linux
# Windows: nvidia-smi -l 1
```

### Docker
```bash
# Ver logs Evolution
docker logs -f evolution-api

# Ver logs app
docker logs -f whatsapp-copilot

# Restart serviços
docker compose -f templates/docker-compose.evolution.yml restart

# Backup SQLite
docker exec whatsapp-copilot sqlite3 /app/data/copilot.sqlite ".backup /app/backups/manual_$(date +%s).sqlite"

# Entrar no container
docker exec -it whatsapp-copilot sh
```

### Deploy Railway
```bash
# Login
railway login

# Link projeto
railway link

# Deploy
railway up

# Ver logs
railway logs

# Variáveis
railway variables
railway variables set CHAVE=valor

# Shell no container
railway shell
```

---

## 3. Prompts Prontos (Copy-Paste)

### System Prompt Base (para testar no Ollama direto)
```
Você é um assistente pessoal no WhatsApp. Seja conciso, prático e honesto.
Use tools para ações concretas. Não alucine. Admita quando não souber.
Responda em português brasileiro. Use emojis moderadamente.
```

### Prompt para Extrair Fatos (Memória)
```
Analise as mensagens e extraia APENAS fatos/preferências explícitos.
Retorne JSON:
{
  "facts": [{"key": "chave", "value": "valor", "confidence": 0.9}],
  "preferences": [{"content": "texto da preferência", "type": "preference"}]
}
Ignore conversa fiada. Só fatos úteis para personalização futura.
```

### Prompt para Code Review (Tool run_code)
```
Você é um code reviewer sênior. Analise o código quanto a:
1. Bugs lógicos
2. Performance
3. Segurança
4. Boas práticas TypeScript/JS
5. Testabilidade

Retorne: resumo + lista de issues (crítico/maior/menor) + sugestão de fix.
```

### Prompt para Resumo de Artigo (Tool fetch_url + web_search)
```
Resuma o conteúdo em 3 bullets:
- Ideia principal
- Pontos-chave técnicos
- Conclusão/ação recomendada

Máximo 150 palavras. Linguagem técnica acessível.
```

---

## 4. Models Cheatsheet (Dez/2024)

### Locais (Ollama) - Recomendados

| Modelo | RAM | Velocidade | PT-BR | Tools | Melhor Para |
|--------|-----|------------|-------|-------|-------------|
| `llama3.1:8b` | 8GB | ⚡⚡⚡ | Boa | ✅ Nativo | **Default equilibrado** |
| `qwen2.5:7b` | 8GB | ⚡⚡⚡ | **Excelente** | ✅ Nativo | Português nativo |
| `nemotron3:8b` | 8GB | ⚡⚡ | Boa | ✅ Nativo | Raciocínio complexo |
| `phi3.5:3.8b` | 4GB | ⚡⚡⚡⚡⚡ | Ok | ⚠️ Limitado | Máquinas fracas |
| `gemma2:9b` | 8GB | ⚡⚡⚡ | Ok | ✅ | Alternativa Google |

### Cloud Gratuitos (OpenRouter)

| ID | Contexto | Velocidade | Tools | Notas |
|----|----------|------------|-------|-------|
| `meta-llama/llama-3.1-8b-instruct:free` | 128k | ⚡⚡⚡ | ✅ | **Default cloud** |
| `qwen/qwen-2.5-7b-instruct:free` | 32k | ⚡⚡⚡ | ✅ | Melhor PT-BR cloud |
| `google/gemma-2-9b-it:free` | 8k | ⚡⚡⚡⚡ | ✅ | Rápido |
| `mistralai/mistral-nemo:free` | 128k | ⚡⚡ | ✅ | Contexto longo |

### Cloud Gratuitos (Groq)

| ID | Contexto | Velocidade | Tools | Notas |
|----|----------|------------|-------|-------|
| `llama-3.1-8b-instant` | 128k | ⚡⚡⚡⚡⚡ | ✅ | **Mais rápido** |
| `gemma2-9b-it` | 8k | ⚡⚡⚡⚡ | ✅ | Backup speed |
| `mixtral-8x7b-32768` | 32k | ⚡⚡⚡ | ✅ | Mais capaz |

---

## 5. Troubleshooting Rápido

### 🔴 Evolution API não sobe
```bash
# Ver logs
docker logs evolution-api

# Comum: PostgreSQL/Redis não prontos
docker compose -f templates/docker-compose.evolution.yml up -d --force-recreate

# Porta 8080 ocupada?
netstat -ano | findstr :8080  # Windows
lsof -i :8080  # Linux/Mac
```

### 🔴 QR Code não aparece / não conecta
```bash
# 1. Instância já existe? Delete e recrie
curl -X DELETE "http://localhost:8080/instance/delete/copiloto" -H "apikey: $EVOLUTION_API_KEY"

# 2. WhatsApp Web logado em muitos dispositivos? Desconecte todos no celular
# 3. Tente pairing code (sem câmera)
curl -X POST "http://localhost:8080/instance/pairing/copiloto" \
  -H "apikey: $EVOLUTION_API_KEY" -H "Content-Type: application/json" \
  -d '{"phoneNumber":"5511999999999"}'
```

### 🔴 Webhook não chega
```bash
# 1. ngrok rodando?
ngrok http 3000
# Copie URL HTTPS → atualize WEBHOOK_URL no .env

# 2. Evolution webhook configurado?
curl -X POST "http://localhost:8080/webhook/set/copiloto" \
  -H "apikey: $EVOLUTION_API_KEY" -H "Content-Type: application/json" \
  -d '{"url":"'$WEBHOOK_URL'","webhook_by_events":true,"events":["MESSAGES_UPSERT"]}'

# 3. Teste manual
curl -X POST $WEBHOOK_URL -H "Content-Type: application/json" -d '{"event":"MESSAGES_UPSERT","instance":"copiloto","data":{"key":{"remoteJid":"5511999999999@s.whatsapp.net","fromMe":false,"id":"test"},"message":{"conversation":"teste"},"pushName":"Teste"}}'
```

### 🔴 Ollama timeout / lento
```bash
# 1. Aumente timeout no .env
OLLAMA_TIMEOUT_MS=60000

# 2. Modelo muito grande para sua RAM?
# Troque por modelo menor:
OLLAMA_MODEL=phi3.5:3.8b  # 4GB RAM
# ou
OLLAMA_MODEL=qwen2.5:7b-instruct-q4_K_M  # 6GB RAM

# 3. GPU não detectada?
OLLAMA_NUM_GPU=0  # Força CPU
# Verifique: ollama run llama3.1:8b "teste" --verbose
```

### 🔴 SQLite "database is locked"
```bash
# 1. WAL mode ativado? (já no código)
# 2. Múltiplos processos? Use apenas 1 instância do app
# 3. Backup travou? Mate processos e restore
pkill -f "node.*index"
cp backups/latest.sqlite data/copilot.sqlite
```

### 🔴 Deploy Railway falha
```bash
# 1. Dockerfile na raiz? Verifique .dockerignore não exclui Dockerfile
# 2. Porta errada? PORT=3000 no Railway Variables
# 3. Health check falha? /health deve retornar 200 em <10s
# 4. Memória? Railway free = 1GB. Reduza num_ctx no Ollama ou use só cloud
```

### 🔴 Tools não funcionam
```bash
# 1. Tool registrada? Verifique logs: "Tools registradas: create_note, search_notes..."
# 2. Parâmetros corretos? LLM deve passar args exatos do schema
# 3. contact_id injetado? No toolExecutor, args.contact_id = mensagem.metadata.contact_id
# 4. Permissões? Google Calendar precisa OAuth válido (refresh_token não expirado)
```

---

## 6. Checklist de Manutenção Semanal

- [ ] `ollama list` → modelos atualizados?
- [ ] `docker logs evolution-api` → erros?
- [ ] `railway logs` / `fly logs` → errors/warnings?
- [ ] Backup SQLite automático rodou? (`ls -la backups/`)
- [ ] Espaço em disco OK? (`df -h` / `dir`)
- [ ] API keys válidas? (OpenRouter, Groq, SerpAPI, OpenWeather)
- [ ] Evolution API health check verde?
- [ ] ngrok/Cloudflare Tunnel ativo?

---

## 7. Links Úteis

| Recurso | Link |
|---------|------|
| Evolution API Docs | https://doc.evolution-api.com |
| Ollama Library | https://ollama.com/library |
| OpenRouter Models | https://openrouter.ai/models |
| Groq Console | https://console.groq.com |
| sqlite-vec | https://github.com/asg017/sqlite-vec |
| Railway Docs | https://docs.railway.app |
| Fly.io Docs | https://fly.io/docs |
| Cloudflare Tunnel | https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/ |
| Baileys (WhatsApp lib) | https://github.com/WhiskeySockets/Baileys |
| Zod (validação) | https://zod.dev |
| Pino (logs) | https://getpino.io |

---

## 8. Próximos Passos Sugeridos

1. **Use no dia a dia** por 1 semana → anote fricções
2. **Adicione 1 tool custom** para seu workflow (ex: Jira, Notion, GitHub)
3. **Configure alertas** (UptimeRobot, Healthchecks.io) no `/health`
4. **Compartilhe** com 1 colega → peça feedback
5. **Contribua** com PR no repositório do curso 🤝

---

> **Lembrete:** Este co-piloto roda **local-first**. Seus dados, conversas e memórias ficam na **sua máquina/servidor**. A nuvem só entra como fallback. Você tem controle total. 🔒

**Bons builds!** 🚀