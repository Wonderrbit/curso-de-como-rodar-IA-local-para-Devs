# M1 — OpenRouter sem mistério

| | |
|---|---|
| **Objetivo** | Criar e proteger uma chave, identificar modelos gratuitos e testar a API antes de envolver a IDE. |
| **Pré-requisito** | M0 concluído e acesso à internet. |
| **Entrega** | Uma chave válida, um modelo gratuito escolhido e uma resposta de teste. |
| **Tempo** | Cerca de 30 minutos. |

## 1. Crie a conta e uma chave separada

Abra https://openrouter.ai/ e crie sua conta. Depois acesse a página de chaves em https://openrouter.ai/settings/keys.

1. Clique para criar uma nova chave.
2. Use um nome reconhecível, como `opencode-estudo-notebook`.
3. Se a interface oferecer limite de gasto, configure o menor limite disponível para estudo. Não adicione créditos para esta aula.
4. Copie a chave imediatamente e guarde em um gerenciador de senhas.
5. Não envie a chave por chat, não cole em prints e não salve em um repositório Git.

> **Uma chave por ambiente:** separar notebook, computador do trabalho e projetos facilita revogar somente a credencial afetada. Criar várias chaves, porém, não multiplica a quota da conta.

### O formato da chave não é um convite para compartilhar

Chaves costumam começar com `sk-or-v1-...`. Em todos os exemplos deste livro, você verá `$OPENROUTER_API_KEY` ou `%OPENROUTER_API_KEY%`, nunca uma chave real.

Se uma chave vazar:

1. revogue-a no painel;
2. crie outra;
3. atualize a conexão no OpenCode;
4. se ela entrou em um commit, considere-a comprometida mesmo após apagar o arquivo.

## 2. Escolha entre roteador e modelo fixo

### Opção A — começar sem escolher modelo

Use:

```text
openrouter/free
```

Esse é o **Free Models Router**. Ele seleciona um modelo gratuito disponível que atenda aos recursos necessários. Sozinho, ele faz fallback apenas entre modelos gratuitos.

**Vantagens:** zero configuração de catálogo, maior chance de encontrar capacidade e seleção conforme recursos da solicitação.

**Desvantagens:** respostas podem variar entre chamadas e o comportamento não é totalmente reproduzível.

### Opção B — fixar uma variante gratuita

Use o identificador completo de um modelo que aparece no catálogo com `:free`, por exemplo:

```text
meta-llama/llama-3.2-3b-instruct:free
```

O exemplo acima demonstra o formato; não é uma recomendação permanente para agentes. Para código com ferramentas, escolha uma variante atual que declare suporte a **tools**.

**Vantagens:** você sabe qual modelo está avaliando e consegue comparar mudanças.

**Desvantagens:** aquele endpoint específico pode ficar saturado ou sair do catálogo.

> **Cuidado com fallback pago:** se você montar uma lista contendo um modelo gratuito seguido de um pago, a cobrança pode ocorrer quando o gratuito falhar. Para manter a aula gratuita, use `openrouter/free` sozinho ou somente variantes `:free`.

## 3. Consulte o catálogo ao vivo

Não dependa de uma lista congelada no tempo. O endpoint público de modelos permite filtrar preço zero.

O curso inclui um script sem dependências:

```bash
$ node labs/listar-modelos-gratis.mjs
```

Para ver apenas modelos com suporte declarado a ferramentas:

```bash
$ node labs/listar-modelos-gratis.mjs --tools
```

Para guardar a lista em JSON e inspecionar contexto, arquitetura e recursos:

```bash
$ node labs/listar-modelos-gratis.mjs --tools --json
```

O script consulta `https://openrouter.ai/api/v1/models`, identifica o Free Models Router e as variantes cujo preço de prompt e completion é zero. A ausência de uma chave não impede a listagem pública.

### Como ler o resultado

Dê preferência a modelos que atendam à tarefa:

| Necessidade | O que procurar |
|---|---|
| Explicar um arquivo | Texto, contexto suficiente e boa resposta em português |
| Agente que edita e testa | Suporte a `tools` |
| Analisar screenshot | Entrada de imagem declarada |
| Projeto grande | Janela de contexto maior, sem presumir que toda ela é gratuita ou rápida |
| Respostas reproduzíveis | Modelo `:free` fixo em vez do roteador |

> **Maior contexto não significa melhor resposta.** Enviar o repositório inteiro aumenta latência e consumo. Contexto certo vence contexto gigante.

## 4. Guarde a chave no ambiente desta sessão

Para o primeiro teste, defina a variável apenas no terminal atual. Feche o terminal para descartá-la depois.

### macOS ou Linux — Bash/Zsh

```bash
$ read -s OPENROUTER_API_KEY
$ export OPENROUTER_API_KEY
```

Cole a chave e pressione Enter após `read -s`. A entrada não aparece na tela.

### Windows — PowerShell

```powershell
PS> $secureKey = Read-Host "Cole a chave do OpenRouter" -AsSecureString
PS> $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
PS> $env:OPENROUTER_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
PS> [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
```

Esse procedimento evita deixar a chave diretamente no histórico do comando. A variável ainda ficará no ambiente de processos filhos dessa sessão; feche o terminal ao terminar.

> **No M2, a conexão interativa do OpenCode evita esse trabalho no dia a dia.** A variável é usada aqui para testar a API de forma independente e para automações que precisem dela.

## 5. Faça a primeira chamada gratuita

O exemplo usa o endpoint compatível com Chat Completions porque sua resposta é simples de inspecionar em qualquer linguagem.

### macOS ou Linux

```bash
$ curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openrouter/free",
    "messages": [
      {"role": "user", "content": "Responda somente: conexão gratuita funcionando."}
    ]
  }'
```

### Windows PowerShell

```powershell
PS> $headers = @{ Authorization = "Bearer $env:OPENROUTER_API_KEY" }
PS> $body = @{
  model = "openrouter/free"
  messages = @(
    @{ role = "user"; content = "Responda somente: conexão gratuita funcionando." }
  )
} | ConvertTo-Json -Depth 5
PS> Invoke-RestMethod -Uri "https://openrouter.ai/api/v1/chat/completions" -Method Post -Headers $headers -ContentType "application/json" -Body $body
```

Se a resposta contiver `choices` e uma mensagem do assistente, a chave e o acesso ao modelo gratuito estão funcionando. O campo `model` da resposta informa qual modelo foi efetivamente escolhido pelo roteador.

### Teste com Node, sem cURL

O laboratório também inclui um teste que não imprime a chave:

```bash
$ node labs/testar-openrouter.mjs
```

Se a variável não estiver definida, o script encerra com uma orientação. Se houver erro HTTP, ele mostra o código e a mensagem da API para facilitar o diagnóstico.

## 6. Confira o consumo e os limites na própria conta

O endpoint `GET /api/v1/key` informa uso, limite da chave e o contador diário de requisições gratuitas.

### macOS ou Linux

```bash
$ curl https://openrouter.ai/api/v1/key \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

### Windows PowerShell

```powershell
PS> Invoke-RestMethod -Uri "https://openrouter.ai/api/v1/key" -Headers $headers
```

Procure no JSON por:

- `limit` e `limit_remaining`: limite financeiro opcional da chave;
- `usage`: consumo da conta associado à chave;
- `is_free_tier`: indicação relacionada ao histórico da conta;
- `free_model_daily_requests.used`: requisições gratuitas registradas no dia UTC;
- `free_model_daily_requests.limit`: teto diário aplicável;
- `free_model_daily_requests.remaining`: quanto resta.

Você também pode acompanhar atividade em https://openrouter.ai/activity e créditos em https://openrouter.ai/settings/credits.

## 7. Ajustes de privacidade antes do código real

Abra as configurações de privacidade em https://openrouter.ai/settings/privacy.

1. Leia as opções de treinamento e políticas dos provedores.
2. Desative opções de compartilhamento/treinamento que não façam sentido para você.
3. Se precisar de Zero Data Retention, verifique quais endpoints são elegíveis; isso pode reduzir ou eliminar modelos gratuitos disponíveis.
4. Entenda que bloqueios de política podem produzir erro “no allowed providers”. Isso é uma restrição de roteamento, não necessariamente uma falha da chave.

> **Privacidade pode reduzir disponibilidade.** É melhor receber um erro explícito do que desativar uma proteção sem entender o impacto. Para código confidencial, escolha um runtime local em vez de enfraquecer suas regras.

## Laboratório — passe no teste dos três sinais

Você conclui este módulo quando tiver:

1. **Sinal de autenticação:** a API responde sem `401`.
2. **Sinal de gratuidade:** o modelo usado é `openrouter/free` ou uma variante `:free`.
3. **Sinal de observabilidade:** você localizou o contador diário em `/api/v1/key`.

Anote somente o identificador do modelo e o limite, nunca a chave:

```text
IDE escolhida: ______________________________
Modelo inicial: openrouter/free
Modelo alternativo com tools: _______________
Limite diário informado pela conta: __________
```

## Erros comuns

| Erro | Significado | O que fazer |
|---|---|---|
| `401 Unauthorized` | Chave ausente, incorreta ou revogada | Recrie a variável/conexão e teste com `/api/v1/key` |
| `402 Payment Required` | Saldo/limite financeiro ou orçamento impede a chamada | Confirme que o ID termina em `:free` ou é `openrouter/free`; consulte `/api/v1/key` |
| `404 No endpoints found` | Modelo inexistente, variante indisponível ou recurso não suportado | Consulte o catálogo ao vivo e use `openrouter/free` |
| `429 Rate limit exceeded` | Limite por minuto/dia ou saturação do provedor | Respeite `Retry-After`, use backoff e aguarde; não faça rajada de tentativas |
| “No allowed providers” | Preferências de privacidade/roteamento excluíram endpoints | Revise as políticas ou escolha outro modelo gratuito elegível |
| PowerShell recusa `curl` com sintaxe estranha | Alias e diferenças de shell | Use o exemplo `Invoke-RestMethod` |

## Checklist final

- [ ] Criei uma chave específica para estudo e sei revogá-la.
- [ ] Não salvei a chave no Git, no ebook ou em capturas de tela.
- [ ] Entendi a diferença entre `openrouter/free` e `:free`.
- [ ] Consultei o catálogo ao vivo e encontrei uma opção com tools.
- [ ] Fiz uma chamada de teste e recebi uma mensagem válida.
- [ ] Consultei meu uso e limites em `/api/v1/key`.
- [ ] Revisei as preferências de privacidade da conta.

---

**Próximo passo:** no M2, você instalará o OpenCode V2, conectará essa conta com `/connect` e fará a primeira pergunta ao projeto pelo terminal.
