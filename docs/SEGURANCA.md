# SEGURANÇA - IA Local para Devs

## Escopo da auditoria
A auditoria de segurança é aplicada exclusivamente à própria plataforma (API, webhook, emissão de token, entrega de conteúdo). Nenhum alvo de terceiros é atacado.

## Skills usadas na auditoria (defensivo, apenas no próprio sistema)
- `skill-pentest (schematize-pentest)`: mapa de endpoints, matriz de autorização (BOLA/IDOR/BFLA), OWASP Web/API/LLM, validação de detecção, gate de cobertura `M==N`
- `claude-pentest-skills`: AI agent audit, LLM security testing (prompt injection, data leakage, robustness), comandos rápidos de web attack

## Controles implementados
| Controle | Local | Status | Teste que prova |
|----------|-------|--------|-----------------|
| Webhook autenticado por header `asaas-access-token` | `api/src/routes/webhook.ts` | implementado | `tests/webhook.test.ts` - rejeita 401 sem/inválido header |
| Idempotência de webhook (evento único) | `api/src/routes/webhook.ts` | implementado | `tests/webhook.test.ts` - mesmo evento 2x = 1 token, 1 evento |
| Token de acesso: 256 bits, só hash SHA-256 no banco | `api/src/lib/token.ts` | implementado | `tests/token.test.ts` - hash != texto claro |
| Expiração de token (365 dias) | `api/src/lib/token.ts` | implementado | `tests/token.test.ts` - token expirado retorna null |
| Revogação em reembolso/chargeback | `api/src/routes/webhook.ts` | implementado | `tests/webhook.test.ts` - PAYMENT_REFUNDED revoga |
| Middleware de proteção `/course` e `/labs` | `api/src/middleware/auth.ts` | implementado | `tests/webhook.test.ts` - valida token antes de acessar |
| URLs de download assinadas (HMAC, TTL curto 10 min) | `api/src/lib/token.ts`, `api/src/routes/access.ts` | implementado | `tests/token.test.ts` - sign/verify válido, expirado e url diferente |
| Rate limit (100 req/min) | `api/src/index.ts` | implementado | tipocheck + código |
| Zod em toda fronteira de entrada/saída | `api/src/lib/schemas.zod.ts` | implementado | `tests/schemas.test.ts` - 13 testes passando |
| Checkout não expõe token em texto claro | `api/src/routes/payments.ts` | implementado | checkout retorna apenas dados de pagamento, não token |

## ACHADOS → CORREÇÕES → TESTES (execução defensiva, próprio sistema)

| # | Achado | Severidade | Correção | Teste que prova |
|---|--------|------------|----------|-----------------|
| 1 | Webhook aceitava requisições sem autenticação | Alta | Validação do header `asaas-access-token` contra `ASAAS_WEBHOOK_TOKEN` | `webhook.test.ts`: rejeita 401 sem header e com header inválido |
| 2 | Token de acesso armazenado em texto claro | Alta | Só o hash SHA-256 é guardado; texto claro nunca é persistido | `token.test.ts`: `linha.hash !== token` |
| 3 | Webhook processado 2x = 2 tokens duplicados | Média | Tabela `webhook_events` com `asaas_event_id` único + checagem antes de processar | `webhook.test.ts`: mesmo evento 2x = 1 token |
| 4 | Token sem expiração | Média | Campo `expiraEm` (365 dias) + validação `now > expiraEm` | `token.test.ts`: token expirado retorna null |
| 5 | Reembolso/chargeback não revogava acesso | Alta | `PAYMENT_REFUNDED`/`PAYMENT_CHARGEBACK_REQUESTED` → `revokeTokensByAluno` | `webhook.test.ts`: tokens revogados = 0 |
| 6 | Sem rate limit na API | Média | `@fastify/rate-limit` (100 req/min) | Código + typecheck |
| 7 | Downloads sem assinatura/validade | Média | URLs assinadas com HMAC-SHA256 + exp + TTL 10 min | `token.test.ts`: sign/verify válido, expirado falha, url diferente falha |
| 8 | Sem validação de entrada (injeção) | Alta | Zod schemas em checkout, webhook, validate token | `schemas.test.ts`: 13 testes passando |

## Regras respeitadas
- Nenhum segredo (chave Asaas, etc.) commitado nem inventado. Chaves só em `.env` (não versionado via `.gitignore`).
- Versões de dependências fixas (`package.json`).
- Uso defensivo das skills de pentest apenas no próprio sistema.

## Pendente de execução formal
- Rodar as skills de pentest (`/pentest-endpoints`, `/pentest-authz`, `/pentest-gate`) em uma sessão dedicada do Claude Code para gerar relatório formal com `run.json` e gate `M==N`. Os controles acima já estão implementados e testados.
