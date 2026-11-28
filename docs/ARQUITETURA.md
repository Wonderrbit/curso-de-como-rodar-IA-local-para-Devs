# ARQUITETURA - IA Local para Devs

## Visão geral
Plataforma de curso pago "IA Local para Devs". Stack:

- **Site**: Astro estático + MDX (páginas de venda + área do aluno)
- **API**: Fastify + Node 20 + TypeScript
- **Banco**: SQLite (Drizzle ORM) — arquivo local `data/dev.sqlite`
- **IA local**: Ollama (principal) e llama.cpp (avançado)
- **Pagamento**: Asaas (sandbox por padrão, produção via `ASAAS_ENV=production`)
- **Runtime**: Docker Compose (`docker compose up`) ou `pnpm i && pnpm dev`

## Componentes
| Componente | Caminho | Responsabilidade |
|------------|---------|------------------|
| API | `/api` | Pagamentos (Asaas), webhook, emissão/validação de token, middleware de proteção |
| Site | `/site` | Página de vendas e área do aluno (conteúdo protegido por token) |
| Course | `/course` | Módulos M0-M10 em MDX |
| Labs | `/labs/*` | Um projeto pronto por módulo (README, .env.example, `pnpm start`, testes) |
| Scripts | `/scripts` | setup, check-hardware, smoke tests |
| Docs | `/docs` | ARQUITETURA.md, SEGURANCA.md, SKILLS_USADAS.md, PENDENCIAS.md |

## Fluxo de pagamento (Asaas)
1. Aluno escolhe plano → API cria cliente e cobrança (Pix/boleto/cartão)
2. Webhook do Asaas confirma `PAYMENT_RECEIVED` / `PAYMENT_CONFIRMED`
3. API emite token de acesso (hash SHA-256 no banco, texto claro enviado ao aluno)
4. Aluno acessa conteúdo via token; middleware valida em `/course` e `/labs`
5. Reembolso/chargeback revoga o token

## Variáveis de ambiente
Ver `.env.example` na raiz e em `/api`.
