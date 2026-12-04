# M2 — OpenCode instalado e conectado

| | |
|---|---|
| **Objetivo** | Instalar o OpenCode V2, conectar o OpenRouter e obter a primeira resposta dentro de um projeto. |
| **Pré-requisito** | Chave do OpenRouter criada e testada no M1. |
| **Entrega** | OpenCode respondendo com `openrouter/free` ou uma variante `:free`. |
| **Tempo** | Cerca de 35 minutos. |

## 1. Escolha a instalação para o seu sistema

A instalação oficial atual do OpenCode V2 oferece script para macOS/Linux, pacote npm `@opencode/cli` e binários independentes. Na documentação usada nesta edição, gerenciadores de pacotes npm não eram suportados no Windows; por isso, o caminho recomendado ali é o binário oficial.

> **Não misture versões:** o pacote V2 é `@opencode/cli`. Tutoriais antigos podem citar `opencode-ai`, campos `permission` ou ações `bash`. Este curso usa a configuração V2, com `permissions` e `shell`.

### Windows 10/11 x64 — binário oficial

1. Baixe o ZIP oficial x64 em https://opencode.ai/update/api/latest/cli/opencode/opencode-windows-x64.zip.
2. Para Windows ARM64, use o link ARM64 da página oficial https://opencode.ai/docs/.
3. Extraia o conteúdo para uma pasta permanente, por exemplo `C:\Tools\OpenCode`.
4. Localize `opencode.exe` dentro da pasta extraída.
5. Abra **Configurações do Windows → Sistema → Sobre → Configurações avançadas do sistema → Variáveis de Ambiente**.
6. Em **Variáveis de usuário**, edite `Path` e adicione a pasta que contém `opencode.exe`, não o caminho do arquivo.
7. Feche e reabra completamente a IDE e o terminal.

Confira:

```powershell
PS> opencode --version
```

Se preferir automatizar a extração em PowerShell depois de baixar o ZIP para `Downloads`:

```powershell
PS> $destino = "$env:LOCALAPPDATA\Programs\OpenCode"
PS> New-Item -ItemType Directory -Force $destino
PS> Expand-Archive -Path "$env:USERPROFILE\Downloads\opencode-windows-x64.zip" -DestinationPath $destino -Force
PS> $destino
```

O último comando mostra a pasta que deve ser adicionada ao `Path`. Confira se o executável está nessa pasta ou em uma subpasta antes de configurar.

### macOS ou Linux — script oficial

```bash
$ curl -fsSL https://opencode.ai/v2/install | bash
```

Feche e reabra o terminal, depois valide:

```bash
$ opencode --version
```

Leia qualquer script antes de executar se essa for a política de segurança do seu ambiente. Você também pode baixar o binário correspondente na página oficial e instalá-lo manualmente.

### macOS ou Linux — alternativa com npm

Com Node.js e npm já configurados:

```bash
$ npm install -g @opencode/cli
$ opencode --version
```

Se houver erro de permissão global, não use `sudo` automaticamente. Prefira o script/binário oficial ou configure um prefixo npm dentro da sua pasta de usuário.

### Verificação sem depender da IDE

```bash
$ opencode --help
```

O comando deve exibir as opções da CLI. Se funcionar em um terminal externo, mas não no integrado, a IDE herdou um `PATH` antigo: feche todas as janelas da IDE e abra novamente.

## 2. Abra um projeto seguro para experimentar

Crie uma pasta chamada `meu-primeiro-agente` e abra essa pasta na IDE. Dentro dela, crie um arquivo `LEIA-ME.txt` com este conteúdo:

```text
Projeto: Meu primeiro agente
Objetivo: aprender a usar OpenCode com modelos gratuitos.
Regra: nunca alterar arquivos sem explicar o plano antes.
```

No terminal integrado, confirme a pasta:

```bash
$ pwd
```

Inicie:

```bash
$ opencode
```

A interface do OpenCode ocupa o terminal. O diretório em que você o iniciou define onde ele procura arquivos e executa comandos.

> Se a interface parecer “parada” em um terminal antigo, experimente Windows Terminal, Ghostty, WezTerm, Alacritty ou Kitty. No Windows, o terminal atual do VS Code costuma oferecer melhor renderização que um console legado.

## 3. Conecte o OpenRouter pelo fluxo oficial

Dentro da interface do OpenCode, digite:

```text
/connect
```

1. Pesquise e selecione **OpenRouter**.
2. Quando solicitado, cole sua chave.
3. Conclua a conexão.
4. Não cole a chave no prompt normal da conversa.

Em seguida, abra o seletor:

```text
/models
```

Procure **Free Models Router**, `openrouter/free` ou uma variante cujo nome termine em **free**. Se estiver em dúvida, comece pelo Free Models Router.

O identificador completo usado internamente pelo OpenCode combina o nome do provider e o ID do modelo. Assim, o Free Models Router aparece na configuração como:

```text
openrouter/openrouter/free
       └───────┬───────┘
               └─ ID do modelo no OpenRouter: openrouter/free
       prefixo do provider no OpenCode: openrouter
```

Visualmente, a divisão correta é `openrouter/` + `openrouter/free`. A repetição parece estranha, mas está correta.

## 4. Faça a primeira pergunta sem permitir alterações

Com o modelo selecionado, envie:

```text
Leia apenas o arquivo LEIA-ME.txt. Resuma o objetivo e a regra deste projeto.
Não edite arquivos e não execute comandos de escrita.
```

O agente deve localizar/ler o arquivo e responder com base nele. Se o modelo gratuito escolhido não oferecer ferramentas, o Free Models Router deve procurar uma opção compatível; se uma variante fixa falhar, volte para `openrouter/free`.

### Primeira tarefa com criação controlada

Depois do teste de leitura, envie:

```text
Crie um arquivo OLA.md com um título, três tópicos sobre o que eu aprendi e um
checklist para eu praticar amanhã. Antes de criar, mostre um plano curto e aguarde
minha confirmação. Não altere LEIA-ME.txt.
```

Revise o plano. Se estiver correto, confirme. Ao final, abra `OLA.md` na IDE e confira o resultado.

## 5. Comandos essenciais dentro da interface

| Comando/atalho | Para que serve |
|---|---|
| `/connect` | Conectar um provedor e informar credenciais |
| `/models` | Escolher o modelo da sessão |
| `/agents` | Trocar entre agentes, como `plan` e `build` |
| `/new` | Começar uma sessão separada para outra tarefa |
| `/sessions` | Voltar a sessões anteriores |
| `/undo` | Desfazer a última mensagem e o trabalho associado |
| `/redo` | Restaurar um trabalho desfeito |
| `/editor` | Editar um prompt maior no editor configurado |
| `Shift+Tab` | Alternar agentes/modos disponíveis |
| `Ctrl+C` | Interromper a geração/ação atual |
| `@` no prompt | Buscar e anexar arquivo ao contexto |
| `!` no prompt vazio | Entrar no modo shell, com cuidado |

Os atalhos podem variar por versão e terminal. Use `/` para ver os comandos disponíveis na instalação atual.

## 6. Teste o modo não interativo — opcional

O comando `run` envia um prompt sem abrir a interface completa. Ele é útil para automações, mas uma tarefa de agente pode fazer várias requisições.

```bash
$ opencode run "Liste os arquivos deste projeto e explique qual é o objetivo dele. Não altere nada."
```

Use primeiro em um projeto de estudo e com o modelo gratuito já selecionado/configurado. Para as próximas aulas, a interface interativa facilita revisar permissões.

## 7. Se algo falhar, isole a camada

Siga esta ordem, sem reinstalar tudo:

1. **Binário:** `opencode --version` funciona?
2. **Diretório:** `pwd` mostra a pasta correta?
3. **Provider:** `/connect` contém OpenRouter?
4. **Chave:** `GET /api/v1/key` funciona no terminal?
5. **Modelo:** `/models` mostra o Free Models Router ou uma variante gratuita?
6. **Quota:** `/api/v1/key` ainda mostra requisições restantes?
7. **Recurso:** o modelo suporta ferramentas para a tarefa de agente?

Essa sequência evita o erro clássico de reinstalar a IDE quando o problema era apenas uma variante gratuita saturada.

## Erros comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| `opencode` não é reconhecido no Windows | Pasta ausente no `Path` ou IDE antiga | Localize `opencode.exe`, corrija `Path` e reabra toda a IDE |
| Funciona fora da IDE, mas não dentro | Terminal herdou ambiente antigo | Feche todas as janelas da IDE e teste um novo terminal |
| “No model is available” | Provider sem credencial ou nenhum modelo habilitado | Refaça `/connect` e abra `/models` |
| `401` depois de conectar | Chave copiada com espaço, incompleta ou revogada | Reconecte usando uma chave nova |
| Responde texto, mas não usa ferramentas | Modelo sem tool calling ou recurso incompatível | Use `openrouter/free` ou uma variante `:free` com tools |
| Interface quebra caracteres | Terminal sem recursos adequados | Use um terminal moderno e fonte compatível |
| Cota dispara em uma tarefa | O agente executa múltiplas etapas | Interrompa, reduza escopo e confira o contador diário |

## Checklist final

- [ ] `opencode --version` e `opencode --help` funcionam no terminal integrado.
- [ ] Instalei a V2 sem misturar instruções legadas da V1.
- [ ] Conectei o OpenRouter usando `/connect`.
- [ ] Selecionei um modelo gratuito usando `/models`.
- [ ] O agente leu `LEIA-ME.txt` sem editar nada.
- [ ] Revisei um plano e aprovei a criação de `OLA.md`.
- [ ] Sei interromper uma tarefa e consultar `/models`, `/new` e `/undo`.

---

**Próximo passo:** se sua IDE for VS Code, vá ao M3. Se for Cursor ou Antigravity, você pode ir direto ao M4.
