# PENDENCIAS

Itens que não puderam ser totalmente testados/validadas neste momento.

## 1. Chave de API do Asaas (produção/sandbox real)
- Status: NÃO TESTADO com chave real
- Motivo: chave Asaas não fornecida (o usuário deve informar)
- Impacto: o fluxo de pagamento real (criar cliente/cobrança no Asaas) não foi executado end-to-end contra o Asaas. Os testes da API cobrem com mock do Asaas.
- Como resolver: fornecer `ASAAS_API_KEY` e `ASAAS_WEBHOOK_TOKEN` para o ambiente de teste.

## 2. GPU / Ollama local
- Status: NÃO TESTADO com modelo real
- Motivo: Ollama não instalado nesta máquina; não foi verificado se há GPU disponível
- Impacto: módulos M2-M7 que dependem de Ollama/llama.cpp não foram executados com modelo real (labs M2, M6 são simulados)
- Como resolver: instalar Ollama, rodar `ollama pull <modelo>` e validar os labs com modelo real

## 3. Site / página de vendas (Astro)
- Status: ARQUIVOS CRIADOS, NÃO BUILDADO
- Motivo: `pnpm install` falha neste ambiente Windows (erro `";" isn't supported by any available resolver` do pnpm)
- Impacto: não foi possível fazer `pnpm dev` / `pnpm build` do site
- Como resolver: rodar `cd site && pnpm install` em ambiente onde o pnpm funcione, depois `pnpm dev`

## 4. Auditoria de segurança formal (etapa 5)
- Status: CONTROLES IMPLEMENTADOS E TESTADOS, RELATÓRIO FORMAL PENDENTE
- Motivo: requer rodar as skills de pentest (`/pentest-endpoints`, `/pentest-authz`, `/pentest-gate`) em sessão dedicada do Claude Code
- Impacto: docs/SEGURANCA.md tem achados→correções→testes, mas sem relatório formal com `run.json` e gate `M==N`
- Como resolver: executar as skills de pentest e gerar o relatório

## 5. Revisão final didática (ler cada módulo como iniciante)
- Status: PENDENTE
- Impacto: verificar que todo comando está testado, sem passo oculto

## Já concluído
- Etapa 1: skills + plano (docs/SKILLS_USADAS.md)
- Etapa 2: API + pagamento/token/webhook com testes (34/34 passando, typecheck OK)
- Etapa 3: M0, M1, M2, M3, M4, M5, M6, M7, M8, M9, M10 com labs testados
- Etapa 4: site (arquivos .astro criados, build pendente por problema do pnpm no Windows)
- Etapa 5: controles de segurança implementados e testados (docs/SEGURANCA.md preenchido)
