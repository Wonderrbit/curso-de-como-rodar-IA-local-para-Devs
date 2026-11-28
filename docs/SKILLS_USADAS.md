# SKILLS USADAS

Registro de qual skill externa foi usada em qual etapa deste projeto, conforme exigido pelo passo 0.

| Skill | Repo | Etapa de uso | Como foi usada |
|-------|------|--------------|----------------|
| founder-skill | https://github.com/Jakeschincariol/founder-skill.git | Etapa 1 (posicionamento, oferta, preço, copy) e Etapa 4 (página de vendas) | Frameworks de oferta, precificação (van Westendorp), copy de venda e estrutura do funil de vendas aplicados à landing page e à página de vendas do curso. |
| sellbird | https://github.com/ethanplusai/sellbird.git | Nenhuma | Plataforma de outreach/cold email (venda ativa por e-mail). Não se aplica a uma plataforma de curso pago com checkout próprio. Não foi usada. |
| mattpocock-skills | https://github.com/mattpocock/skills.git | Etapas 2, 3 e 4 (código) | Qualidade de código TypeScript, Zod em fronteiras, TDD red-green-refactor, code review, domain modeling e didática técnica aplicados à API, aos labs e ao site. |
| skill-pentest (schematize-pentest) | https://github.com/skilleds/skill-pentest.git | Etapa 5 (auditoria de segurança) | AppSec defensivo: mapa de endpoints, matriz de autorização (BOLA/IDOR/BFLA), IAM, OWASP Web/API/LLM, validação de detecção, relatório com gate `M==N`. Usado só em ambiente próprio/autorizado. |
| claude-pentest-skills | https://github.com/bob-reis/claude-pentest-skills.git | Etapa 5 (auditoria de segurança) e módulo M8 | AI agent audit, LLM security testing (prompt injection, data leakage, robustness) e comandos rápidos de web attack. Uso defensivo, só no próprio sistema. |

**Regras respeitadas:**
- Nenhum repo de skill foi usado para atacar terceiros. As skills de pentest são usadas exclusivamente para auditar a própria API, webhook, emissão de token e entrega de conteúdo (defensivo).
- Nenhum segredo (chave Asaas, etc.) foi commitado nem inventado. Chaves ficam somente em `.env`, que não entra no git.
- Versões de dependências fixas (`package.json`), nada abandonado.
