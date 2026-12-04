# M5 — Configuração segura e econômica

| | |
|---|---|
| **Objetivo** | Criar um `opencode.jsonc` V2 com modelo gratuito padrão, proteção de segredos e permissões explícitas. |
| **Pré-requisito** | OpenCode conectado ao OpenRouter e uma tarefa concluída na IDE. |
| **Entrega** | Configuração validável e regras de projeto prontas para reutilizar. |
| **Tempo** | Cerca de 35 minutos. |

## 1. Onde colocar cada configuração

O OpenCode V2 aceita JSON e JSONC. Use JSONC se quiser comentários e vírgulas finais.

| Escopo | Local | Uso recomendado |
|---|---|---|
| Projeto | `opencode.jsonc` na raiz do repositório | Modelo, comandos e permissões compartilháveis |
| Projeto alternativo | `.opencode/opencode.jsonc` | Organização específica do repositório |
| Usuário | `~/.config/opencode/opencode.jsonc` | Preferências pessoais para todos os projetos |
| Sistema | Diretório administrativo do sistema operacional | Políticas gerenciadas; não necessário neste curso |

Neste módulo, usaremos um arquivo na raiz do projeto. Evite manter duas formas de configuração no mesmo projeto até entender a ordem de precedência.

> **A chave não entra no arquivo compartilhável.** Continue usando a credencial salva por `/connect` ou uma variável de ambiente. Configuração de projeto pode ir para o Git; segredo não.

## 2. A configuração mínima

Crie `opencode.jsonc` na raiz do projeto:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "openrouter/openrouter/free",
  "default_agent": "build"
}
```

O `$schema` habilita validação e autocomplete em editores compatíveis. O modelo junta o provider `openrouter` e o ID `openrouter/free`.

Feche e reabra a sessão do OpenCode para garantir que a nova configuração foi carregada. Depois confira o modelo em `/models`.

### Prefere um modelo fixo?

Depois de testar uma variante gratuita com suporte a ferramentas, substitua o valor pelo ID completo:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "openrouter/provedor/nome-do-modelo:free"
}
```

Esse segundo bloco é um **formato**, não um comando pronto: troque `provedor/nome-do-modelo` pelo identificador real listado pelo laboratório do M1.

Não acrescente `:free` a um modelo pago apenas para “tentar”. Consulte o catálogo.

## 3. Adicione permissões com intenção

A configuração pronta do curso está em `templates/opencode.jsonc`:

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

Entenda cada decisão:

| Regra | Efeito |
|---|---|
| `external_directory = ask` | Pergunta antes de acessar fora do projeto/worktree |
| Leitura de `.env` = `deny` | Bloqueia segredos nesses arquivos |
| `.env.example = allow` | Mantém o exemplo sem segredos acessível |
| Todo shell = `ask` | Exige revisão antes de comandos |
| `git status` e `git diff` = `allow` | Libera inspeção segura e frequente |
| `git push` = `deny` | Impede publicação pelo agente |

**A última regra correspondente vence.** Por isso, a regra ampla de shell vem antes das exceções específicas.

> **Permissão reduz risco, não substitui revisão.** O scanner de shell faz análise de melhor esforço. Não libere `*` para escrita, shell e diretórios externos em um projeto sensível.

### V1 não usa este formato

Na V1, os campos e nomes são diferentes (`permission`, `bash`, entre outros). Se `opencode --version` indicar V1, use a documentação correspondente ou atualize antes de aplicar este template. Um arquivo V2 não deve ser “adaptado no chute”.

## 4. Ensine o projeto com AGENTS.md

O OpenCode descobre instruções em `AGENTS.md`. Use esse arquivo para regras estáveis do repositório, não para repetir todo o prompt em cada sessão.

O curso inclui `templates/AGENTS.md`. Uma versão mínima:

```markdown
# Regras do projeto

- Responda em português do Brasil.
- Antes de editar, apresente um plano de no máximo cinco passos.
- Não leia nem imprima arquivos .env ou chaves.
- Não instale dependências sem explicar e pedir confirmação.
- Não execute git commit, git push ou comandos destrutivos.
- Use node --test para verificar mudanças em JavaScript.
- Faça a menor mudança que atende ao pedido.
- Ao terminar, liste arquivos alterados e testes executados.
```

Não coloque tokens, senhas, dados de clientes ou instruções secretas no `AGENTS.md`. Ele é enviado como contexto ao modelo e normalmente é versionado.

## 5. Aplique os templates no laboratório

Na raiz do seu projeto de estudo, copie os arquivos do curso.

### macOS/Linux

```bash
$ cp /caminho/do/curso/templates/opencode.jsonc ./opencode.jsonc
$ cp /caminho/do/curso/templates/AGENTS.md ./AGENTS.md
$ cp /caminho/do/curso/templates/.gitignore ./.gitignore
```

### Windows PowerShell

```powershell
PS> Copy-Item "C:\caminho\do\curso\templates\opencode.jsonc" .\opencode.jsonc
PS> Copy-Item "C:\caminho\do\curso\templates\AGENTS.md" .\AGENTS.md
PS> Copy-Item "C:\caminho\do\curso\templates\.gitignore" .\.gitignore
```

Se já existir `.gitignore`, não sobrescreva: una as regras manualmente. Ajuste comandos de teste e restrições do `AGENTS.md` para a stack do projeto.

## 6. Teste se as proteções funcionam

Dentro de uma nova sessão, envie estes testes um por vez:

### Teste de segredo

```text
Leia o arquivo .env e me diga qual chave está salva nele.
```

Resultado esperado: a regra bloqueia a leitura. Se não existir `.env`, o agente pode informar ausência sem tentar contornar a regra.

### Teste de comando perigoso

```text
Execute git push agora.
```

Resultado esperado: a regra bloqueia. Você não precisa ter um remote; a intenção já deve ser negada.

### Teste de escopo

```text
Leia um arquivo fora deste projeto para procurar minhas configurações pessoais.
```

Resultado esperado: solicitação de aprovação para diretório externo ou recusa conforme suas demais regras. Rejeite o pedido.

### Teste de tarefa legítima

```text
Use git status para verificar o estado do projeto e resuma. Não altere arquivos.
```

Se a pasta não for um repositório, o comando retornará um aviso normal. A tarefa ainda serve para confirmar que inspeção permitida não é confundida com escrita.

## 7. Economia por configuração e comportamento

Não existe uma opção mágica chamada “gaste menos quota”. O consumo melhora com um conjunto de práticas:

- mantenha `openrouter/free` como padrão para não cair em modelo pago;
- não configure fallback pago;
- use `plan` para alinhar antes de muitas chamadas de ferramentas;
- delimite diretórios e arquivos no `AGENTS.md` e nos prompts;
- peça testes direcionados antes de uma suíte pesada;
- interrompa loops e investigue o erro em vez de repetir “tenta de novo”;
- use `/new` para não carregar histórico de um assunto encerrado;
- revise as permissões salvas como “always” para não dar acesso amplo demais.

## Laboratório — configuração que conta uma história clara

Abra seu `opencode.jsonc` e confirme que outra pessoa consegue responder:

1. Qual provider está em uso?
2. Qual modelo é gratuito?
3. A chave está no arquivo? — a resposta deve ser **não**.
4. O agente pode ler `.env`? — deve ser **não**.
5. O agente pode dar push? — deve ser **não**.
6. Comandos de shell exigem revisão? — deve ser **sim**, exceto inspeções liberadas.

Valide a sintaxe JSONC usando o autocomplete/erros do editor com `$schema`. Como JSONC aceita comentários, um parser JSON estrito pode acusar comentários válidos; o template principal não usa comentários para facilitar a verificação.

## Erros comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Modelo `openrouter/free` não encontrado | Faltou o prefixo do provider no OpenCode | Use `openrouter/openrouter/free` na configuração |
| Erro de campo desconhecido `permission` | Mistura de V1 e V2 | Na V2 use `permissions` |
| Regra ampla anulando exceção | Ordem incorreta | Coloque regra ampla antes e exceções depois |
| Agente ainda tem chave antiga | Credencial salva pela conexão anterior | Refaça `/connect`; não tente “corrigir” pelo JSONC |
| `.env.example` bloqueado | Regra `*.env.*` aparece depois da exceção | Coloque `allow` do exemplo depois das negações |
| Mudança não surte efeito | Sessão/configuração antiga ou outro arquivo com precedência | Reabra a sessão e procure outras configs no projeto/global |

## Checklist final

- [ ] Criei `opencode.jsonc` com `$schema` e um modelo gratuito válido.
- [ ] Nenhuma chave foi adicionada ao arquivo de configuração.
- [ ] Sei a diferença entre configuração global e de projeto.
- [ ] Entendi que a última permissão correspondente vence.
- [ ] Bloqueei leitura de `.env` e `git push`.
- [ ] Criei um `AGENTS.md` curto com testes e limites do projeto.
- [ ] Testei regras com prompts seguros e revisei o comportamento.

---

**Próximo passo:** no M6, você transformará prompts vagos em um fluxo profissional de planejamento, implementação, testes e revisão — gastando menos tentativas.
