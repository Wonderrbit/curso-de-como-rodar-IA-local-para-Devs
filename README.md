# IA Local para Devs

Repositório com **três cursos completos** sobre IA local para desenvolvedores. Todo material é prático: teoria direta, comandos copiáveis, labs prontos e checklists.

## 📚 Cursos Disponíveis

| Curso | Descrição | Módulos | Público |
|-------|-----------|---------|---------|
| **[Playbook IA Local (M0–M10)](course/)** | Curso principal pago: do zero à produção com RAG, MCP, Fine-tuning, Docker | 11 | Devs que querem dominar IA local completa |
| **[OpenCode + IA Grátis](curso-ia-gratis-na-ide/)** | Usar OpenCode + OpenRouter/Groq grátis no dia a dia | 10 | Devs que querem IA na IDE sem custo |
| **[WhatsApp IA Co-piloto](curso-whatsapp-ia-copiloto/)** | Assistente pessoal no WhatsApp com Ollama + Evolution API | 10 | Devs que querem automação prática no WhatsApp |

---

## 🎯 Playbook IA Local (M0–M10) — Curso Principal

> **Formato:** 11 módulos práticos · **Runtime:** Ollama & llama.cpp · **Stack:** Node.js, TypeScript, Zod, MCP · **Dados & RAG:** SQLite, BM25 + Vetorial · **Ajuste Fino:** LoRA/QLoRA → GGUF · **Deploy:** Docker Compose & Evals

### Mapa da Trilha

| Módulo | Título | Lab | Tempo |
|--------|--------|-----|-------|
| M0 | Mapa do território: hardware, custos, privacidade | `labs/m0-check-hardware` | 1h |
| M1 | Hardware e escolha de modelo: VRAM/RAM, quantização | `labs/m1-modelo-escolha` | 1h |
| M2 | Instalar e rodar: Ollama, API OpenAI-compatible, benchmark | `labs/m2-ollama-benchmark` | 2h |
| M3 | Arquitetura de app: camadas, streaming, fila, cache, fallback | `labs/m3-app-basico` | 2h |
| M4 | Saída estruturada com Zod: agente com retry e guardrails | `labs/m4-agente-zod` | 2h |
| M5 | MCP: servidor TypeScript com tools (arquivos, SQLite, HTTP) | `labs/m5-mcp-servidor` | 2h |
| M6 | RAG: chunks atômicos, busca híbrida (BM25+vetorial), evals | `labs/m6-rag-atomico` | 3h |
| M7 | Fine-tuning: LoRA/QLoRA, exportar GGUF para Ollama | `labs/m7-fine-tuning` | 3h |
| M8 | Segurança: prompt injection, sandbox, evals de regressão | `labs/m8-seguranca` | 2h |
| M9 | Produção: Docker Compose, atualização de modelos, monitoramento | `labs/m9-producao` | 2h |
| M10 | Projeto final: assistente local 100% offline (RAG + MCP + Zod) | `labs/m10-assistente-final` | 4h |

### Como rodar os labs (M0–M10)

```bash
# Pré-requisitos: Node 20+, pnpm 9+
# Cada lab é independente:

cd labs/m0-check-hardware
pnpm install
pnpm start      # roda o script
pnpm test       # valida a lógica
```

> **Nota:** Labs M4, M5, M8, M10 usam validadores embutidos (sem dependências externas) para garantir "copia, cola, roda" em qualquer máquina. Em produção, use Zod real e `@modelcontextprotocol/sdk`.

---

## 💻 OpenCode + IA Grátis na IDE

Curso gratuito para usar **OpenCode** com modelos gratuitos via **OpenRouter** e **Groq** direto no terminal/IDE.

### Módulos (10 + bônus)

| Módulo | Título | Arquivo |
|--------|--------|---------|
| 00 | Boas-vindas | `00-inicio.md` |
| 01 | Mapa do gratuito | `01-mapa.md` |
| 02 | OpenRouter sem mistério | `02-openrouter.md` |
| 03 | OpenCode instalado e conectado | `03-opencode.md` |
| 04 | IA dentro do VS Code | `04-vscode.md` |
| 05 | Cursor e Antigravity | `05-cursor-antigravity.md` |
| 06 | Configuração segura | `06-configuracao.md` |
| 07 | Prompts e fluxo profissional | `07-workflow.md` |
| 08 | Privacidade e troubleshooting | `08-seguranca.md` |
| 09 | Projeto final: DevNotes | `09-projeto-final.md` |
| 10 | Bônus: cola, prompts, fontes | `10-bonus.md` |

### Lab prático: DevNotes
```bash
cd curso-ia-gratis-na-ide/labs/devnotes-gabarito
pnpm install
pnpm test
```

---

## 📱 WhatsApp IA Co-piloto

Construa um **assistente pessoal no WhatsApp** com:
- 🔒 **IA Local (Ollama)** — privacidade total
- ☁️ **Fallback Cloud** — OpenRouter/Groq grátis
- 🧠 **Memória + RAG** — lembra preferências, busca semântica
- 🛠️ **Tools reais** — notas, agenda, web, código, clima
- 🚀 **Deploy grátis** — Railway, Fly.io, Cloudflare Tunnel

### Módulos (10 + bônus)

| Módulo | Título | Arquivo |
|--------|--------|---------|
| 00 | Boas-vindas | `00-inicio.md` |
| M0 | Arquitetura do Co-piloto | `01-conceitos.md` |
| M1 | Evolution API do zero | `02-evolution-api.md` |
| M2 | IA Local com Ollama | `03-llm-local.md` |
| M3 | APIs Gratuitas (OpenRouter/Groq) | `04-llm-cloud.md` |
| M4 | Orquestrador Local → Cloud | `05-orquestrador.md` |
| M5 | Contexto, Memória e RAG | `06-contexto-memoria.md` |
| M6 | Tools: Agenda, Notas, Web, Código | `07-ferramentas.md` |
| M7 | Personalidade e Guardrails | `08-personalidade.md` |
| M8 | Deploy Gratuito | `09-deploy.md` |
| M9 | Projeto Final Integrado | `10-projeto-final.md` |
| Bônus | Cola, Prompts, Troubleshooting | `11-bonus.md` |

### Quickstart
```bash
cd curso-whatsapp-ia-copiloto
cp templates/.env.example .env
# Edite .env com suas keys

# 1. Suba Evolution API
docker compose -f templates/docker-compose.evolution.yml up -d

# 2. Instale Ollama e modelo
ollama pull llama3.1:8b

# 3. Instale deps e rode
npm install
npm run dev

# 4. Configure ngrok e webhook
ngrok http 3000
# Atualize WEBHOOK_URL no .env
```

---

## 🛠️ Stack Comum

| Camada | Tecnologia |
|--------|------------|
| LLM Local | Ollama (llama3.1:8b, qwen2.5:7b, etc.) |
| LLM Cloud | OpenRouter (grátis), Groq (grátis) |
| Framework | Node.js 20+, TypeScript, Fastify |
| Validação | Zod |
| Banco | SQLite (better-sqlite3), vec0 para vetorial |
| MCP | `@modelcontextprotocol/sdk` |
| Deploy | Docker, Railway, Fly.io, Cloudflare Tunnel |
| Testes | Vitest |

---

## 📁 Estrutura do Repositório

```
.
├── course/                          # Playbook IA Local (M0–M10)
│   ├── m0/ ... m10/                 # README.md de cada módulo
│   └── README.md                    # Índice do curso principal
├── curso-ia-gratis-na-ide/          # Curso OpenCode + IA Grátis
│   ├── course/                      # 11 módulos em .md
│   ├── labs/                        # Labs práticos
│   └── templates/                   # .env.example, AGENTS.md
├── curso-whatsapp-ia-copiloto/      # Curso WhatsApp Co-piloto
│   ├── course/                      # 11 módulos em .md
│   ├── labs/                        # 9 labs (vazios, para implementar)
│   └── templates/                   # .env.example, docker-compose
├── labs/                            # Labs do Playbook Principal (M0–M10)
│   ├── m0-check-hardware/
│   ├── m1-modelo-escolha/
│   ├── m2-ollama-benchmark/
│   ├── m3-app-basico/
│   ├── m4-agente-zod/
│   ├── m5-mcp-servidor/
│   ├── m6-rag-atomico/
│   ├── m7-fine-tuning/
│   ├── m8-seguranca/
│   ├── m9-producao/
│   └── m10-assistente-final/
├── api/                             # API de pagamentos (Asaas) - curso principal
│   ├── src/
│   ├── tests/
│   └── .env.example
├── site/                            # Landing page (Astro)
│   ├── src/
│   └── public/
├── docs/
│   ├── PLAYBOOK_COMPLETO.md         # Material completo do curso principal
│   ├── PENDENCIAS.md                # Itens pendentes
│   ├── ARQUITETURA.md
│   ├── SEGURANCA.md
│   └── SKILLS_USADAS.md
├── docker-compose.yml               # API + Ollama (curso principal)
├── .env.example                     # Variáveis de ambiente (sem segredos)
└── README.md                        # Este arquivo
```

---

## 🔐 Variáveis de Ambiente

Nunca commite `.env` real. Use os arquivos `.env.example` de cada curso:

```bash
# Curso principal
cp .env.example .env

# OpenCode + IA Grátis
cp curso-ia-gratis-na-ide/templates/.env.example .env

# WhatsApp Co-piloto
cp curso-whatsapp-ia-copiloto/templates/.env.example .env
```

### Principais variáveis (curso principal)
| Variável | Descrição |
|----------|-----------|
| `ASAAS_API_KEY` | Chave do Asaas (sandbox/produção) |
| `ASAAS_WEBHOOK_TOKEN` | Token do webhook Asaas |
| `DOWNLOAD_SIGNING_SECRET` | Segredo para URLs assinadas (32+ chars) |
| `ACCESS_TOKEN_SECRET` | Segredo para tokens de acesso (32+ chars) |
| `OLLAMA_URL` | URL do Ollama (ex: http://localhost:11434) |

---

## ✅ Checklist de Qualidade

- [ ] Todos os labs têm `pnpm test` passando
- [ ] TypeScript compila sem erros (`pnpm --filter api typecheck`)
- [ ] Sem segredos no código (API keys, tokens, CPF, emails reais)
- [ ] `.env` no `.gitignore`
- [ ] Documentação atualizada

---

## 📄 Licença

MIT — Use livremente para aprendizado, projetos pessoais ou comerciais.

---

## 🤝 Contribuição

1. Fork o repo
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona X'`)
4. Push (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

---

## 📞 Contato

- **Autor:** Luiz Dranka
- **LinkedIn:** [luiz-dranka](https://linkedin.com/in/luiz-dranka)
- **GitHub:** [Wonderrbit](https://github.com/Wonderrbit)

> **Dica:** Se estiver fazendo o curso pago no Hotmart, o material completo está em `docs/PLAYBOOK_COMPLETO.md` e os labs em `labs/m0-*` até `labs/m10-*`.