# IA Local para Devs — Labs do Curso

Repositório com os **labs práticos** do curso "IA Local para Devs" (M0–M10). Cada lab é independente, roda com `pnpm install && pnpm start` e tem testes com `pnpm test`.

> **Nota:** Este repo contém apenas os laboratórios. O conteúdo teórico completo (aulas, explicações, checklists) está no material do aluno (Hotmart/área do aluno).

---

## 📦 Labs Disponíveis (M0–M10)

| Módulo | Lab | Descrição | Comando |
|--------|-----|-----------|---------|
| M0 | `labs/m0-check-hardware/` | Diagnóstico de hardware (VRAM/RAM/CPU) + recomendação de modelo | `pnpm start` |
| M1 | `labs/m1-modelo-escolha/` | Matriz VRAM/RAM, quantização Q4/Q5/Q8, escolha por tarefa | `pnpm start` |
| M2 | `labs/m2-ollama-benchmark/` | Instalar Ollama, baixar modelo, API OpenAI-compatível, benchmark tokens/s | `pnpm start` |
| M3 | `labs/m3-app-basico/` | App com streaming, fila (concorrência 1), cache, observabilidade, fallback | `pnpm start` |
| M4 | `labs/m4-agente-zod/` | Agente com saída estruturada Zod, retry com erro devolvido, guardrails | `pnpm start` |
| M5 | `labs/m5-mcp-servidor/` | Servidor MCP TypeScript com tools (arquivos, SQLite, HTTP) validadas | `pnpm start` |
| M6 | `labs/m6-rag-atomico/` | RAG completo: chunking atômico, embedding local, busca híbrida BM25+vetorial | `pnpm start` |
| M7 | `labs/m7-fine-tuning/` | Preparar dataset, treino LoRA/QLoRA, exportar GGUF, Modelfile Ollama | `pnpm start` |
| M8 | `labs/m8-seguranca/` | Prompt injection detection, allowlist tools, sandbox, evals de regressão | `pnpm start` |
| M9 | `labs/m9-producao/` | Docker Compose, healthcheck, atualização de modelos, métricas | `pnpm start` |
| M10 | `labs/m10-assistente-final/` | Projeto final: assistente local 100% offline (RAG + MCP + Zod) | `pnpm start` |

---

## 🚀 Como Rodar Qualquer Lab

```bash
# Pré-requisitos: Node 20+, pnpm 9+

# 1. Entre no diretório do lab
cd labs/m0-check-hardware

# 2. Instale dependências (a maioria dos labs é zero-dep)
pnpm install

# 3. Rode o script principal
pnpm start

# 4. Rode os testes para validar
pnpm test
```

> **Dica:** Labs M4, M5, M8, M10 usam validadores embutidos (sem dependências externas) para garantir "copia, cola, roda" em qualquer máquina. Em produção, use Zod real e `@modelcontextprotocol/sdk`.

---

## 🏗️ Stack dos Labs

| Camada | Tecnologia |
|--------|------------|
| LLM Local | Ollama (llama3.1:8b, qwen2.5:7b, etc.) |
| Runtime | Node.js 20+, TypeScript (ESM) |
| Validação | Zod (produção) / validador embutido (labs) |
| Banco | SQLite (better-sqlite3), vec0 para vetorial |
| MCP | `@modelcontextprotocol/sdk` |
| Testes | Vitest |

---

## 📁 Estrutura do Repositório

```
.
├── labs/                          # Labs do curso (M0–M10)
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
├── api/                           # API de pagamentos (Asaas) - usada no curso
│   ├── src/
│   ├── tests/
│   └── .env.example
├── site/                          # Landing page (Astro)
│   ├── src/
│   └── public/
├── docs/
│   ├── PENDENCIAS.md
│   ├── ARQUITETURA.md
│   ├── SEGURANCA.md
│   └── SKILLS_USADAS.md
├── docker-compose.yml             # API + Ollama
├── .env.example                   # Variáveis de ambiente (sem segredos)
└── README.md                      # Este arquivo
```

---

## 🔐 Variáveis de Ambiente

```bash
cp .env.example .env
# Edite .env com suas chaves (Asaas, etc.)
```

### Principais variáveis
| Variável | Descrição |
|----------|-----------|
| `ASAAS_API_KEY` | Chave do Asaas (sandbox/produção) |
| `ASAAS_WEBHOOK_TOKEN` | Token do webhook Asaas |
| `DOWNLOAD_SIGNING_SECRET` | Segredo para URLs assinadas (32+ chars) |
| `ACCESS_TOKEN_SECRET` | Segredo para tokens de acesso (32+ chars) |
| `OLLAMA_URL` | URL do Ollama (ex: http://localhost:11434) |

---

## ✅ Checklist de Qualidade

- [ ] Todos os labs têm `pnpm test` passando (11/11)
- [ ] TypeScript compila sem erros (`pnpm --filter api typecheck`)
- [ ] Sem segredos no código (API keys, tokens, CPF, emails reais)
- [ ] `.env` no `.gitignore`

---

## 📄 Licença

MIT — Use livremente para aprendizado, projetos pessoais ou comerciais.

---

## 📞 Contato

- **Autor:** Luiz Dranka
- **LinkedIn:** [luiz-dranka](https://linkedin.com/in/luiz-dranka)
- **GitHub:** [Wonderrbit](https://github.com/Wonderrbit)

> **Alunos do curso:** O material teórico completo (aulas, comandos, troubleshooting, checklists) está na área do aluno no Hotmart. Este repo serve apenas como base de código dos labs.