# Bônus — Cola de bolso, prompts e fontes

## 1. Setup essencial em dez passos

Use esta página depois de concluir a trilha uma vez. Na primeira vez, siga os capítulos completos.

1. Crie uma chave em https://openrouter.ai/settings/keys.
2. Revise https://openrouter.ai/settings/privacy.
3. Instale o OpenCode V2 por https://opencode.ai/docs/.
4. Abra a pasta do projeto na IDE.
5. Abra o terminal integrado e execute `opencode --version`.
6. Execute `opencode`.
7. Dentro do agente, rode `/connect`, escolha OpenRouter e cole a chave.
8. Rode `/models` e escolha Free Models Router ou uma variante `:free` com tools.
9. Teste: “Leia @AGENTS.md e resuma as regras; não edite nada.”
10. Faça plano → implementação → testes → revisão de diff.

## 2. Comandos que você mais vai usar

### Terminal do sistema

```bash
$ opencode --version
$ opencode --help
$ opencode
$ opencode run "Explique este repositório sem alterar arquivos."
```

### Dentro do OpenCode

```text
/connect
/models
/agents
/new
/sessions
/undo
/redo
/editor
```

### Laboratórios deste ebook

```bash
$ node labs/verificar-setup.mjs
$ node labs/listar-modelos-gratis.mjs --tools
$ node labs/testar-openrouter.mjs
$ node labs/verificar-limites.mjs
$ node --test
```

## 3. Configuração V2 mínima

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "openrouter/openrouter/free",
  "default_agent": "build",
  "permissions": [
    { "action": "external_directory", "resource": "*", "effect": "ask" },
    { "action": "read", "resource": "*.env", "effect": "deny" },
    { "action": "read", "resource": "*.env.*", "effect": "deny" },
    { "action": "read", "resource": "*.env.example", "effect": "allow" },
    { "action": "shell", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "git status *", "effect": "allow" },
    { "action": "shell", "resource": "git diff *", "effect": "allow" },
    { "action": "shell", "resource": "git push *", "effect": "deny" }
  ]
}
```

Lembre-se:

- a chave fica em `/connect` ou no ambiente, não nesse arquivo;
- a última regra correspondente vence;
- V1 usa outra estrutura de permissões;
- `openrouter/openrouter/free` = provider OpenCode + ID do Free Models Router.

## 4. Prompt universal para tarefas pequenas

```text
Contexto: <stack e arquivos relevantes com @>.
Objetivo: <comportamento observável>.
Escopo: altere somente <arquivos>; não mude <contrato/comportamento>.
Restrições: sem dependências, sem commit/push, sem ler segredos.
Aceite: <três critérios>.
Verificação: <testes e comandos>.
Primeiro apresente um plano curto e aguarde aprovação. Se houver ambiguidade importante,
pergunte antes de editar. Ao final, liste arquivos alterados e resultados dos testes.
```

## 5. Galeria de prompts úteis

### Onboarding de projeto

```text
Sem editar, explique a arquitetura deste repositório em até 12 linhas.
Indique entrypoint, camada de domínio, testes e comandos de execução.
Cite arquivos como evidência e não leia .env ou dumps.
```

### Plano de correção

```text
Investigue o erro <erro completo e sem segredos> em @<arquivo>.
Não edite ainda. Apresente duas hipóteses no máximo, a evidência que falta para escolher
entre elas e um teste que reproduza o problema.
```

### Implementação delimitada

```text
Implemente o plano aprovado, somente nos arquivos <lista>.
Preserve a API pública. Não instale pacotes e não altere testes sem explicar.
Rode <comando> ao final e relate a saída real.
```

### Revisão antes de aceitar

```text
Revise o diff sem editar. Procure corretude, segurança, escopo, regressões e testes ausentes.
Cite arquivo e linha, classifique por severidade e não proponha melhorias cosméticas fora
do objetivo. Liste também os riscos que os testes não cobrem.
```

### Continuação sem desperdiçar contexto

```text
Leia @PROGRESSO.md e apenas os arquivos da etapa <etapa>.
Resuma o que está pronto, o que falta e qual verificação já passou.
Não refaça trabalho concluído. Proponha o próximo passo e aguarde aprovação.
```

### Explicação de diff

```text
Explique o diff atual para uma pessoa iniciante, arquivo por arquivo.
Diga por que cada alteração é necessária, qual comportamento muda e como o teste comprova.
Aponte qualquer alteração que não tenha relação clara com o objetivo.
```

## 6. Árvore de decisão para modelos gratuitos

```text
Precisa apenas testar rapidamente?
└─ Sim → openrouter/free

Precisa repetir e comparar o mesmo modelo?
└─ Sim → escolha provedor/modelo:free no catálogo ao vivo

O agente precisa ler/editar/testar?
└─ Sim → confirme suporte a tools; se falhar, volte ao Free Models Router

Recebeu 404 ou endpoint indisponível?
└─ Consulte GET /api/v1/models; não invente o sufixo :free

Recebeu 429?
└─ Pare, respeite Retry-After e consulte GET /api/v1/key

Precisa de uso intenso e previsível em produção?
└─ Avalie plano pago ou infraestrutura local; quota gratuita não é SLA
```

## 7. Tabela de resgate

| Problema | Primeira ação | Não faça primeiro |
|---|---|---|
| Comando não encontrado | `opencode --version` e revisão do `PATH` | Trocar chave |
| `401` | Testar `/api/v1/key` e refazer `/connect` | Reinstalar IDE |
| `402` | Conferir ID gratuito, limite e saldo | Comprar créditos por impulso |
| `404` | Consultar catálogo e recursos do modelo | Criar IDs manualmente |
| `429` | Backoff e contador diário | Retry em rajada |
| Sem tools | Usar `openrouter/free` ou variante com tools | Reescrever todo o projeto |
| Extensão não funciona | Usar terminal integrado e `@arquivo` | Instalar VSIX desconhecido |
| Diff fora do escopo | Interromper, revisar e desfazer seletivamente | `git reset --hard` |
| Teste falhou | Ler asserção e diff | Trocar de modelo |
| Quota nativa acabou | Verificar qual produto emitiu o erro | Confundir com quota OpenRouter |

## 8. Glossário sem jargão

**Agente:** software que usa um modelo e ferramentas para realizar uma tarefa em etapas.

**API:** interface que permite a um programa solicitar respostas de outro serviço.

**API key:** credencial secreta que identifica e autoriza sua conta.

**Contexto:** informações enviadas ao modelo, incluindo prompt, arquivos e histórico.

**Diff:** comparação que mostra linhas adicionadas, removidas e modificadas.

**Fallback:** tentativa automática em outro modelo/provedor quando o primeiro falha. Pode gerar cobrança se incluir modelo pago.

**Fork de VS Code:** IDE derivada da base do VS Code, como Cursor e outras.

**IDE:** ambiente de desenvolvimento integrado, com editor, terminal e ferramentas.

**LLM/modelo:** sistema de linguagem que gera respostas a partir do contexto.

**OpenCode:** agente de código open source usado neste curso.

**OpenRouter:** serviço que unifica acesso e roteamento para modelos de vários provedores.

**Prompt injection:** instrução maliciosa escondida em conteúdo lido pelo agente para tentar mudar seu comportamento.

**Provider:** provedor de modelo ou integração configurada no agente.

**Quota/rate limit:** limite de uso por tempo, requisições ou créditos.

**Tool calling:** capacidade de o modelo solicitar ferramentas estruturadas, como leitura de arquivos ou testes.

**ZDR:** Zero Data Retention, política de não retenção rotineira de prompts/respostas nos endpoints elegíveis, conforme os termos do serviço.

## 9. Fontes oficiais

Conteúdo técnico revisado em **30/11/2026**. Links e regras podem mudar; confirme sempre antes de atualizar o curso.

### OpenCode

- Introdução e instalação V2: https://opencode.ai/docs/
- Providers e OpenRouter: https://opencode.ai/docs/providers/
- Configuração V2: https://opencode.ai/docs/config/
- Modelos: https://opencode.ai/docs/models/
- CLI: https://opencode.ai/docs/cli/
- Interface TUI e contexto: https://opencode.ai/docs/cli/tui/
- Permissões V2: https://opencode.ai/docs/permissions/
- Extensões/IDE (página V1 na data da revisão): https://opencode.ai/docs/ide/
- Esquema de configuração: https://opencode.ai/config.json

### OpenRouter

- Início rápido: https://openrouter.ai/docs/quickstart
- Variante gratuita `:free`: https://openrouter.ai/docs/guides/routing/model-variants/free
- Free Models Router: https://openrouter.ai/docs/guides/routing/routers/free-router
- Guia do Free Models Router: https://openrouter.ai/docs/cookbook/get-started/free-models-router-playground
- Limites e quotas: https://openrouter.ai/docs/api_reference/limits
- Perguntas frequentes: https://openrouter.ai/docs/faq
- Catálogo de modelos: https://openrouter.ai/models
- API pública de modelos: https://openrouter.ai/api/v1/models
- Atividade: https://openrouter.ai/activity
- Privacidade: https://openrouter.ai/settings/privacy
- Coleta de dados: https://openrouter.ai/docs/guides/privacy/data-collection
- Políticas dos provedores: https://openrouter.ai/docs/guides/privacy/provider-logging

### IDEs

- VS Code: https://code.visualstudio.com/docs
- Terminal integrado do VS Code: https://code.visualstudio.com/docs/terminal/basics
- Cursor: https://cursor.com/docs
- Chaves nativas do Cursor: https://cursor.com/docs/settings/api-keys
- Antigravity — primeiros passos: https://antigravity.google/docs/getting-started
- Antigravity — modelos: https://antigravity.google/docs/models/
- Antigravity — planos e limites: https://antigravity.google/docs/plans/

### Laboratórios

- Node.js LTS: https://nodejs.org/
- Test runner do Node: https://nodejs.org/api/test.html

## 10. Como manter o ebook atualizado

Antes de uma nova turma ou publicação:

1. Rode os testes do material com `node scripts/test.mjs`.
2. Gere novamente com `node scripts/build.mjs`.
3. Confira instalação e campos V2 na documentação do OpenCode.
4. Rode `node labs/listar-modelos-gratis.mjs --tools`.
5. Consulte os limites atuais em uma conta de teste, sem expor a chave.
6. Revise as páginas de planos do Cursor/Antigravity.
7. Teste o site em desktop e celular e gere um novo PDF.
8. Atualize a data de revisão e os links que mudaram.

Não transforme a lista de modelos do dia em promessa permanente. O valor durável do curso está no método: validar camada por camada, escolher pelo catálogo e medir pelo uso real.

## 11. Certificado pessoal de conclusão

Preencha quando conseguir explicar e reproduzir sem acompanhar o passo a passo:

```text
Eu concluí “Como Rodar IA de Graça na Sua IDE”.

IDE utilizada: __________________________________________
Modelo gratuito escolhido: _______________________________
Projeto final: DevNotes
Data: ____ / ____ / ________

Consigo:
[ ] conectar OpenCode e OpenRouter;
[ ] selecionar modelos gratuitos pelo catálogo;
[ ] usar contexto e regras de projeto;
[ ] planejar, executar, testar e revisar;
[ ] proteger segredos e diagnosticar quotas;
[ ] explicar o código do meu projeto final.
```

---

### Fim — e começo

A melhor configuração não é a que tem mais ferramentas. É a que você entende, consegue revisar e consegue refazer.

Comece pequeno. Use dados fictícios. Leia o diff. Rode os testes. E, quando o gratuito deixar de atender, você terá conhecimento suficiente para escolher conscientemente entre otimizar o fluxo, usar outro modelo, pagar pela demanda real ou migrar para IA local.
