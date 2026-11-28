# IA Local para Devs

Curso pago MASTIGADO para devs que nunca rodaram IA local. Cada módulo: objetivo, pré-requisito, teoria em ≤1 página, passo a passo com comandos copiáveis, lab pronto, erros comuns e checklist final.

## Módulos

| Módulo | Título | Tempo estimado | Lab |
|--------|--------|----------------|-----|
| M0 | Mapa do território: o que é IA local, quando vale a pena, custos, privacidade | 1h | check-hardware |
| M1 | Hardware e escolha de modelo: VRAM/RAM, quantização, contexto | 1h | check-hardware |
| M2 | Instalar e rodar: Ollama e llama.cpp, baixar modelos, API OpenAI, benchmark | 2h | rodar-ollama |
| M3 | Arquitetura de app com IA local: camadas, streaming, fila, cache, observabilidade | 2h | app-basico |
| M4 | Saída estruturada e autonomia com Zod | 2h | agente-zod |
| M5 | MCP: servidor MCP com TypeScript + Zod | 2h | mcp-servidor |
| M6 | RAG com chunks atômicos + contextual retrieval | 3h | rag-atomico |
| M7 | Fine-tuning: LoRA/QLoRA, exportar para GGUF, rodar no Ollama | 3h | fine-tuning |
| M8 | Segurança e qualidade: prompt injection, sandbox, evals | 2h | segredos |
| M9 | Produção: Docker, atualização de modelos, monitoramento | 2h | producao |
| M10 | Projeto final: assistente local com RAG + MCP + agente Zod, 100% offline | 4h | assistente-final |

## Como rodar tudo em 10 minutos

### Pré-requisitos
- Node 20+
- pnpm 9+
- Docker (opcional, alternativa ao pnpm)

### Opção A: Docker (mais rápido)
```bash
# 1. Clone o repositório
git clone https://github.com/Wonderrbit/curso-de-como-rodar-IA-local-para-Devs.git
cd curso-de-como-rodar-IA-local-para-Devs

# 2. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env e preencha ASAAS_API_KEY e ASAAS_WEBHOOK_TOKEN

# 3. Suba a API + Ollama
docker compose up -d

# 4. Verifique que a API está no ar
curl http://localhost:3333/health
# Retorno esperado: {"status":"ok"}
```

### Opção B: pnpm (sem Docker)
```bash
# 1. Clone o repositório
git clone https://github.com/Wonderbbit/curso-de-como-rodar-IA-local-para-Devs.git
cd curso-de-como-rodar-IA-local-para-Devs

# 2. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env e preencha ASAAS_API_KEY e ASAAS_WEBHOOK_TOKEN

# 3. Instale dependências
pnpm install

# 4. Rode a API
pnpm --filter api dev

# 5. Verifique que a API está no ar
curl http://localhost:3333/health
# Retorno esperado: {"status":"ok"}
```

### Opção C: Site (página de vendas + área do aluno)
O site estático está em `site/public/` e pode ser servido por qualquer servidor estático:
```bash
cd site
# Sirva a pasta public/ com qualquer servidor, ex.:
npx serve public/
# Acesse http://localhost:3000
```

## Verificações rápidas

| O que testar | Comando | Retorno esperado |
|--------------|---------|------------------|
| API online | `curl http://localhost:3333/health` | `{"status":"ok"}` |
| Criar cobrança | `curl -X POST http://localhost:3333/payments/checkout -H "Content-Type: application/json" -d '{"plano":"basico","nome":"João","email":"joao@exemplo.com","billingType":"PIX"}'` | JSON com `asaasPaymentId` |
| Validar token | `curl -X POST http://localhost:3333/access/validate -H "Content-Type: application/json" -d '{"token":"SEU_TOKEN"}'` | `{"valido":true}` |

## Testes
```bash
# Testes da API
pnpm --filter api test

# Testes de cada lab
cd labs/m0-check-hardware && pnpm test
cd labs/m1-modelo-escolha && pnpm test
# ... repita para m2-m10
```

## PENDENCIAS
Veja `docs/PENDENCIAS.md` para itens que requerem chave Asaas real, GPU/Ollama ou revisão final.

## Checklist de go-live
Veja a seção correspondente em `docs/PENDENCIAS.md` (Asaas produção, domínio, termos, LGPD).
