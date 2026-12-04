# M4 — Cursor e Antigravity

| | |
|---|---|
| **Objetivo** | Usar o mesmo OpenCode gratuito no Cursor ou no Google Antigravity sem confundir o agente externo com o agente nativo. |
| **Pré-requisito** | M2 concluído. |
| **Entrega** | Uma sessão OpenCode funcional na IDE escolhida. |
| **Tempo** | Cerca de 30 minutos. |

## 1. A ideia central: duas IAs podem coexistir

Cursor e Antigravity possuem recursos nativos de IA. O OpenCode no terminal é um agente independente, com configuração, sessões, modelos e quotas próprios.

Pense assim:

```text
CURSOR / ANTIGRAVITY
├── Agente nativo da IDE → conta e modelos da IDE
└── Terminal integrado
    └── OpenCode → sua chave OpenRouter → modelo gratuito
```

Não há problema em testar os dois. Há problema em esperar que a chave configurada no OpenCode altere o seletor de modelos do agente nativo. São sistemas diferentes.

> **Regra de segurança operacional:** não deixe o agente nativo e o OpenCode editando os mesmos arquivos ao mesmo tempo. Conclua e revise uma tarefa antes de iniciar outra.

## 2. Cursor com OpenCode

### Instalação e primeiro acesso

1. Baixe o Cursor em https://cursor.com/ e abra a pasta de estudo.
2. Abra o terminal integrado pelo menu **Terminal → New Terminal**.
3. Execute `opencode --version`.
4. Inicie com `opencode`.
5. Se necessário, use `/connect` e `/models` para conferir a conexão existente.

Envie o teste:

```text
Leia @LEIA-ME.txt e diga qual é o objetivo do projeto. Não edite nenhum arquivo.
```

O resultado deve ser equivalente ao VS Code, porque o agente e o modelo são os mesmos.

### Extensão OpenCode no Cursor

A documentação do OpenCode lista Cursor entre os forks populares compatíveis com a extensão. Procure **OpenCode** no marketplace acessível pela sua versão do Cursor.

Se a extensão não aparecer ou os atalhos não funcionarem:

1. mantenha a rota universal pelo terminal;
2. confirme que o executável está no `PATH`;
3. anexe arquivos manualmente com `@`;
4. consulte a documentação atual da extensão antes de instalar arquivos VSIX de terceiros.

### O que não fazer com a chave do OpenRouter

Não presuma que colar a chave no campo de API da OpenAI, Anthropic ou Google nas configurações nativas do Cursor habilitará o catálogo gratuito do OpenRouter.

A tela de chaves nativas do Cursor é destinada aos providers suportados por ele e às regras do próprio produto. O caminho suportado e previsível deste curso é:

```text
Cursor → terminal → OpenCode → provider OpenRouter
```

Isso evita problemas de verificação de chave, endpoint base, disponibilidade de modelos personalizados e cobrança inesperada no agente nativo.

### Limites gratuitos do Cursor não controlam o OpenCode

Se o chat nativo informar falta de quota, o OpenCode ainda pode funcionar com a quota do OpenRouter. O inverso também é verdadeiro. Verifique sempre qual agente mostrou a mensagem.

## 3. Google Antigravity com OpenCode

### Instalação e primeiro acesso

1. Baixe o Antigravity pela página oficial https://antigravity.google/download.
2. Abra seu projeto/pasta de estudo.
3. Abra o terminal integrado.
4. Execute `opencode --version` e depois `opencode`.
5. Confirme o provider e o modelo com `/connect` e `/models`.

Teste com uma tarefa de leitura antes de permitir alterações:

```text
Explore apenas os arquivos de texto da raiz e explique o objetivo deste workspace.
Não edite arquivos e não execute comandos destrutivos.
```

### O agente nativo gratuito é outra possibilidade

O Antigravity oferece recursos e quotas para contas pessoais, incluindo modelos disponíveis no plano gratuito conforme a política vigente. Você pode experimentar o painel nativo separadamente com sua conta Google.

Na documentação de planos consultada nesta edição, o Antigravity informava que **não havia suporte a BYOK ou endpoint personalizado para ampliar limites**. Portanto, este curso não ensina a “colocar OpenRouter no modelo nativo do Antigravity”. O OpenCode é a ponte externa.

### Extensões e compatibilidade

O Antigravity possui extensões e um ecossistema próprio, mas a disponibilidade da extensão OpenCode pode variar por versão e marketplace. A rota universal dispensa essa verificação: se o terminal executa o binário, o fluxo principal funciona.

### Quotas e cobranças separadas

- O uso do OpenCode aparece no OpenRouter.
- O uso do agente nativo aparece nas configurações/uso do Antigravity e da conta Google.
- Esgotar uma quota não significa esgotar a outra.
- Não ative uso de créditos excedentes em nenhum painel sem decidir conscientemente aceitar cobrança.

## 4. Matriz de escolha sem confusão

| Situação | Melhor caminho |
|---|---|
| Quero aprender sem pagar e com o mesmo fluxo nas três IDEs | OpenCode + `openrouter/free` no terminal |
| Quero atalhos e seleção integrada no VS Code/Cursor | Extensão OpenCode, se disponível; terminal como fallback |
| Quero usar os recursos visuais nativos do Antigravity | Conta Google e quota nativa, sem OpenRouter |
| Quero um modelo fixo e repetível | Variante `:free` compatível, escolhida no `/models` do OpenCode |
| Meu modelo nativo está sem quota | Teste o OpenCode, que usa outra conta e outra quota |
| Preciso de privacidade total | Runtime local; nenhum dos caminhos em nuvem deste módulo |

## 5. Laboratório — prove a independência

Na sua IDE, execute estas verificações e anote os resultados:

```bash
$ pwd
$ opencode --version
```

Dentro do OpenCode:

```text
/models
```

Depois envie:

```text
Crie um arquivo AMBIENTE.md contendo apenas: a IDE que estou usando, a data de hoje,
o objetivo do projeto e um checklist com três próximos passos. Não inclua chaves,
caminhos pessoais ou dados da minha conta. Mostre o plano antes de criar.
```

Critérios de aceite:

- o arquivo foi criado na pasta correta;
- o conteúdo não inventou versão ou chave;
- o agente nativo da IDE não foi necessário;
- o OpenRouter registrou a atividade da tarefa;
- você consegue explicar qual quota foi consumida.

## 6. Fluxo recomendado no dia a dia

1. Abra somente uma pasta raiz por agente.
2. Faça um commit ou backup antes de experimentos, se você já usa Git.
3. Comece com pergunta de leitura para validar contexto.
4. Peça plano para tarefas com mais de um arquivo.
5. Implemente em escopo pequeno.
6. Rode testes e revise o diff na IDE.
7. Abra `/new` para uma tarefa não relacionada.
8. Consulte atividade/limite no painel correto.

## Erros comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| O seletor nativo não mostra `openrouter/free` | O seletor não pertence ao OpenCode | Use `/models` dentro da sessão OpenCode |
| A chave é recusada nas configurações nativas | Provider/endpoint não suportado pela IDE | Não insista; use a integração OpenCode + OpenRouter |
| Extensão não aparece no marketplace | Fork, canal ou versão diferente | Use o terminal integrado e `@arquivo` |
| Duas IAs alteraram o mesmo trecho | Agentes executados em paralelo | Interrompa, revise o diff e use um agente por vez |
| Mensagem de quota parece contraditória | Quotas de produtos diferentes | Identifique se o erro veio da IDE ou do OpenRouter |
| Antigravity nativo não aceita endpoint | Limitação documentada do produto | Use o agente nativo sem BYOK ou o OpenCode no terminal |

## Checklist final

- [ ] Entendi que agente nativo e OpenCode possuem configurações independentes.
- [ ] Executei `opencode` no terminal da minha IDE.
- [ ] Selecionei o modelo gratuito dentro do OpenCode, não no seletor nativo.
- [ ] Não tentei usar a chave do OpenRouter como se fosse chave de outro provider.
- [ ] Concluí uma tarefa pequena sem abrir dois agentes no mesmo arquivo.
- [ ] Sei onde consultar o consumo de cada serviço.

---

**Próximo passo:** no M5, você criará uma configuração V2 reutilizável, definirá o modelo gratuito padrão e limitará ações perigosas sem colocar a chave no arquivo.
