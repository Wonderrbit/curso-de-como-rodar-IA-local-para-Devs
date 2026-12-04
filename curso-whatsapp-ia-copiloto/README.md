# WhatsApp IA Co-piloto

> **Curso completo** para construir um assistente pessoal no WhatsApp com IA local (privacidade) + fallback cloud gratuito.

## 🎯 O que você vai construir

Um co-piloto no WhatsApp que:
- 🔒 **Roda IA local** (Ollama) — seus dados não saem da máquina
- ☁️ **Fallback automático** para OpenRouter/Groq (grátis) se local falhar
- 🧠 **Memória persistente** — lembra preferências, fatos, busca semântica (RAG)
- 🛠️ **Tools reais** — notas, agenda, busca web, execução de código, clima
- 🛡️ **Guardrails** — filtros de segurança, sanitização, prompt injection protection
- 🚀 **Deploy gratuito** — Railway, Fly.io ou VPS com HTTPS automático
- 💰 **Custo ~R$ 0** — tudo em tiers gratuitos

## 📚 Estrutura do Curso

| Módulo | Arquivo | Tópico | Duração |
|--------|---------|--------|---------|
| **Intro** | `00-inicio.md` | Boas-vindas, pré-requisitos, visão geral | 10 min |
| **M0** | `01-conceitos.md` | Arquitetura, decisões de design, stack | 20 min |
| **M1** | `02-evolution-api.md` | Evolution API do zero (Docker, QR, webhook) | 40 min |
| **M2** | `03-llm-local.md` | Ollama, modelos, function calling, embeddings | 35 min |
| **M3** | `04-llm-cloud.md` | OpenRouter + Groq (grátis), rate limits | 30 min |
| **M4** | `05-orquestrador.md` | Router Local → Cloud com fallback automático | 45 min |
| **M5** | `06-contexto-memoria.md` | SQLite + vec0, RAG, fatos, contexto dinâmico | 40 min |
| **M6** | `07-ferramentas.md` | 8 tools: notas, agenda, web, código, clima | 50 min |
| **M7** | `08-personalidade.md` | System prompt dinâmico, guardrails, config/user | 35 min |
| **M8** | `09-deploy.md` | Railway/Fly.io, Cloudflare Tunnel, backup, logs | 40 min |
| **M9** | `10-projeto-final.md` | Integração completa, checklist, próximos passos | 90 min |
| **Bônus** | `11-bonus.md` | Cola de comandos, prompts, troubleshooting | Consulta |

**Total estimado:** ~6 horas

## 🚀 Quickstart

```bash
# 1. Clone e entre na pasta
cd curso-whatsapp-ia-copiloto

# 2. Configure ambiente
cp templates/.env.example .env
# Edite .env com suas keys

# 3. Suba Evolution API + DB + Redis
docker compose -f templates/docker-compose.evolution.yml up -d

# 4. Instale Ollama e modelo
# Windows: winget install Ollama.Ollama
# Linux/Mac: curl -fsSL https://ollama.com/install.sh | sh
ollama pull llama3.1:8b

# 5. Instale deps do projeto
npm install

# 6. Exponha webhook local (ngrok)
ngrok http 3000
# Copie URL https://xxx.ngrok-free.app → cole no .env como WEBHOOK_URL

# 7. Crie instância Evolution + conecte WhatsApp
# (veja curso/02-evolution-api.md para comandos exatos)

# 8. Rode em dev
npm run dev

# 9. Teste: mande "Oi" no WhatsApp
```

## 📁 Estrutura do Projeto Final

```
whatsapp-copilot/
├── src/
│   ├── index.ts                 # Entry point + Express + Webhook
│   ├── config.ts                # Validação env (Zod)
│   ├── evolution/               # Wrapper Evolution API
│   ├── llm/                     # Orquestrador + Ollama + Cloud
│   ├── memory/                  # SQLite + vec0 + RAG
│   ├── tools/                   # 8 tools registradas
│   ├── personality/             # Prompt dinâmico + Guardrails
│   └── utils/                   # Logger, helpers
├── labs/                        # Scripts de teste por módulo
├── templates/                   # Docker, .env, configs
├── Dockerfile
├── docker-compose.yml
├── package.json
└── tsconfig.json
```

## 🛠️ Stack Principal

| Camada | Tecnologia | Por que |
|--------|------------|---------|
| WhatsApp | **Evolution API** | Grátis, open-source, webhook nativo, multi-instância |
| IA Local | **Ollama** | Modelos GGUF, API OpenAI-compatível, GPU/CPU |
| IA Cloud | **OpenRouter + Groq** | Modelos grátis, velocidade, fallback |
| Orquestração | **TypeScript + Node.js** | Tipagem, ecossistema, deploy simples |
| Memória | **SQLite + vec0** | Leve, arquivo único, busca vetorial nativa |
| Deploy | **Docker + Railway/Fly** | Grátis, SSL, logs, restart automático |

## 🎓 Pré-requisitos

| Nível | O que precisa saber |
|-------|---------------------|
| **Iniciante** | Instalar programas, rodar comandos no terminal |
| **Dev Júnior** | JavaScript/TypeScript básico, async/await, JSON |
| **Dev Pleno+** | Docker, webhooks, APIs, testes, observabilidade |

> **Dica:** Se travar, vá direto ao **Bônus (11-bonus.md)** — tem cola de comandos e troubleshooting.

## 💡 Filosofia: Local-First com Fallback

```
┌─────────────────────────────────────────────┐
│           SEU CO-PILOTO WHATSAPP            │
├─────────────────────────────────────────────┤
│  ☁️  Cloud (OpenRouter/Groq)  ← FALLBACK    │
│         ↑  se local falhar/lento            │
│  🔒  Local (Ollama)        ← PADRÃO         │
│         ↑  privacidade, custo zero          │
└─────────────────────────────────────────────┘
```

**Regra de ouro:** Tudo funciona **100% local** primeiro. Nuvem só como backup.

## 📖 Como Estudar

1. **Leia o módulo** → entenda o conceito
2. **Rode o lab** → `cd labs/mX-xxx && npm install && npx tsx test.ts`
3. **Teste no WhatsApp** → mande msg pro seu número
4. **Quebre, conserte, entenda** → modifique o código
5. **Avance** → próximo módulo

## 🤝 Contribuindo

Encontrou bug? Tem sugestão de tool? Quer melhorar a personalidade?
- Abra issue ou PR
- Compartilhe sua config de personalidade
- Sugira tools para o registry

## 📄 Licença

MIT — Use livremente, inclusive comercialmente.

---

**Próximo passo:** Comece pelo **[M0: Arquitetura do Co-piloto](course/01-conceitos.md)** 👉