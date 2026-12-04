# Boas-vindas ao Curso: WhatsApp IA Co-piloto

> **Objetivo:** Construir um assistente pessoal no WhatsApp que roda IA local (privacidade) com fallback para nuvem gratuita, usando Evolution API.

---

## O que você vai ter ao final

| Funcionalidade | Descrição |
|----------------|-----------|
| 🤖 **Chat contínuo** | Conversa natural no WhatsApp, mantém contexto |
| 🔒 **IA Local (Ollama)** | Dados não saem da sua máquina |
| ☁️ **Fallback Cloud** | OpenRouter/Groq grátis se local falhar |
| 🧠 **Memória + RAG** | Lembra preferências, busca seus arquivos |
| 🛠️ **Tools reais** | Agenda, notas, busca web, executa código |
| 🚀 **Deploy grátis** | Railway, Fly.io ou VPS barata |
| 💰 **Custo ~R$ 0** | Tudo com tiers gratuitos |

---

## Pré-requisitos

| Nível | O que precisa saber |
|-------|---------------------|
| **Iniciante** | Instalar programas, rodar comandos no terminal |
| **Dev Júnior** | JavaScript/TypeScript básico, async/await, JSON |
| **Dev Pleno+** | Docker, webhooks, APIs, testes, observabilidade |

> **Dica:** Se travar em algum módulo, pule para o **Bônus (11-bonus.md)** — lá tem "cola" de comandos e troubleshooting.

---

## Estrutura do Curso

```
curso-whatsapp-ia-copiloto/
├── course/           # Aulas em markdown (este arquivo + 11 módulos)
├── labs/             # Scripts prontos para rodar
│   ├── m1-evolution-setup/
│   ├── m2-ollama-local/
│   ├── m3-openrouter-groq/
│   ├── m4-orchestrator/
│   ├── m5-memory-rag/
│   ├── m6-tools/
│   ├── m7-personality/
│   ├── m8-deploy/
│   └── m9-final-project/
├── templates/        # Docker-compose, .env.example, prompts
└── README.md
```

---

## Como estudar

1. **Leia o módulo** → entenda o conceito
2. **Rode o lab** → `cd labs/mX-xxx && npm install && npm run dev`
3. **Teste no WhatsApp** → mande msg pro seu número
4. **Quebre, conserte, entenda** → modifique o código
5. **Avance** → próximo módulo

---

## Stack Principal

| Camada | Tecnologia | Por que |
|--------|------------|---------|
| WhatsApp | **Evolution API** | Grátis, open-source, webhook nativo, multi-instância |
| IA Local | **Ollama** | Modelos GGUF, API OpenAI-compatível, GPU/CPU |
| IA Cloud | **OpenRouter + Groq** | Modelos grátis (Llama, Gemma, Qwen), velocidade |
| Orquestração | **TypeScript + Node.js** | Tipagem, ecossistema, deploy simples |
| Memória | **SQLite + Vec** | Leve, arquivo único, busca vetorial nativa |
| Deploy | **Docker + Railway/Fly** | Grátis, SSL, logs, reinício automático |

---

## Filosofia: "Progressive Enhancement"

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

> **Regra de ouro:** Tudo funciona **100% local** primeiro. Nuvem só como backup.

---

## Próximo passo

→ **M0: Arquitetura do Co-piloto** (`01-conceitos.md`)

Entenda o fluxo de dados, decisões de design e como os módulos se conectam.