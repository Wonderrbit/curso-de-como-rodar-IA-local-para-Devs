# M0 — O mapa do gratuito

| | |
|---|---|
| **Objetivo** | Entender o papel de cada ferramenta, os limites do “de graça” e verificar se o ambiente está pronto. |
| **Pré-requisito** | Nenhum. |
| **Entrega** | Diagnóstico do ambiente e escolha consciente da rota de instalação. |
| **Tempo** | Cerca de 25 minutos. |

## 1. As quatro peças do quebra-cabeça

### IDE: sua mesa de trabalho

VS Code, Cursor e Antigravity são os ambientes em que você abre o projeto, lê arquivos, acompanha diffs e usa o terminal. A IDE não precisa fornecer o modelo de IA: o OpenCode fará esse trabalho.

Isso significa que você pode usar a edição gratuita da IDE e ainda assim ter um agente de código conectado ao OpenRouter.

### OpenCode: o agente

OpenCode é um agente de código open source. Ele não é o modelo de linguagem. Sua função é orquestrar o trabalho:

- entender seu pedido e as instruções do projeto;
- localizar e ler arquivos relevantes;
- propor um plano;
- editar código com permissão;
- executar comandos e testes;
- devolver o resultado para você revisar.

A licença do agente ser aberta não torna automaticamente gratuitos os modelos conectados a ele. É por isso que o OpenRouter entra na equação.

### OpenRouter: a portaria e o catálogo

OpenRouter reúne modelos de vários provedores atrás de uma API. Você cria uma chave e escolhe o modelo pelo identificador. Há opções pagas e gratuitas.

Neste curso, usaremos somente estas duas formas de seleção:

| Identificador | O que faz | Quando usar |
|---|---|---|
| `openrouter/free` | Escolhe automaticamente um modelo gratuito compatível com os recursos pedidos | Primeiro teste e tarefas variadas |
| `provedor/nome-do-modelo:free` | Seleciona uma variante gratuita específica | Repetibilidade e comparação de resultados |

O sufixo `:free` não pode ser inventado para qualquer modelo. Ele só funciona quando essa variante existe no catálogo.

### Modelo: a inteligência sob demanda

O modelo recebe o prompt e o contexto, gera a resposta e pode solicitar chamadas de ferramentas. Em tarefas de agente, **tool calling** é importante: sem esse recurso, o modelo pode explicar código bem, mas falhar no ciclo de ler arquivos, editar e testar.

## 2. O que “grátis” significa aqui

Você não paga assinatura nem pelos tokens dos modelos marcados como gratuitos. Ainda assim, existem quatro limites:

1. **Requisições por minuto e por dia.** O OpenRouter aplica quotas aos modelos gratuitos.
2. **Capacidade do provedor.** Um modelo pode estar ocupado ou temporariamente indisponível.
3. **Recursos por modelo.** Nem todo modelo aceita imagens, ferramentas ou o mesmo tamanho de contexto.
4. **Tempo e energia.** Seu computador, sua conexão e seu trabalho de revisão continuam tendo custo.

Na documentação consultada para esta edição, contas que compraram menos de 10 créditos tinham até **20 requisições por minuto e 50 por dia** em variantes gratuitas; contas que já compraram pelo menos 10 créditos tinham até **20 por minuto e 1.000 por dia**. Esses valores podem mudar: confirme na página oficial de limites.

> **Não compre créditos para concluir este curso.** A cota menor é suficiente para aprender se você fizer tarefas curtas, evitar repetições automáticas e acompanhar o consumo.

## 3. Gratuito não significa anônimo ou local

Com o caminho deste curso, o tráfego segue da sua máquina para o OpenRouter e dele para o provedor que atende o modelo. Trechos do projeto podem fazer parte desse tráfego.

Antes de usar em um projeto real:

- leia as políticas de privacidade do OpenRouter e dos provedores;
- revise as preferências de treinamento e retenção da conta;
- nunca envie chaves, senhas, dados pessoais ou código que seu contrato proíba compartilhar;
- use um projeto fictício durante as aulas.

O OpenRouter registra metadados básicos e informa que prompts e respostas não são registrados por padrão na API, mas o provedor subjacente tem suas próprias políticas. “Sem custo” não é sinônimo de “sem tratamento de dados”.

## 4. A rota que evita promessas falsas

Há uma diferença entre **usar OpenCode dentro de uma IDE** e **configurar o agente nativo dessa IDE com OpenRouter**.

| Ambiente | Caminho ensinado | O que não presumimos |
|---|---|---|
| VS Code | OpenCode no terminal integrado; extensão opcional | Que toda extensão de chat aceite OpenRouter |
| Cursor | OpenCode no terminal integrado do Cursor | Que o chat nativo aceite qualquer endpoint ou modelo gratuito |
| Antigravity | OpenCode no terminal integrado; agente nativo é uma opção separada | Que o agente nativo aceite BYOK ou endpoint personalizado |

Essa separação é proposital. Você não vai colar uma chave do OpenRouter em um campo “OpenAI API Key” da IDE e torcer para funcionar. O OpenCode possui integração própria com OpenRouter.

## 5. Laboratório — diagnóstico antes da instalação

O script do curso verifica o sistema, detecta terminal/IDE quando possível, testa a presença de comandos e mostra os próximos passos. Ele não instala nada, não envia sua chave e não altera arquivos.

Na pasta do curso, execute:

```bash
$ node labs/verificar-setup.mjs
```

No Windows, se estiver usando o Prompt de Comando ou PowerShell:

```powershell
PS> node labs/verificar-setup.mjs
```

Uma saída semelhante a esta é suficiente:

```text
Sistema: win32 x64
Node.js: v24.x.x — OK para os laboratórios
IDE/terminal: vscode
OpenCode: não localizado — será instalado no M2
OpenRouter: chave ainda não definida — será criada no M1
Próximo passo: abra sua IDE e confirme que o terminal integrado funciona.
```

Se `node` não for reconhecido, você ainda pode seguir a instalação principal. Node só é obrigatório para os laboratórios do ebook e para a instalação via npm em sistemas suportados. Para instalar, use o instalador LTS oficial em https://nodejs.org/ e reabra a IDE.

### Teste o terminal integrado

No VS Code ou Cursor, abra **Terminal → New Terminal**. No Antigravity, abra o terminal pelo menu da IDE. Execute:

```bash
$ pwd
```

No PowerShell, `pwd` também funciona e mostra a pasta atual. Se o terminal abriu dentro do projeto, sua rota universal está pronta.

## 6. Decisões antes de avançar

Marque mentalmente suas escolhas:

- **IDE principal:** VS Code, Cursor ou Antigravity.
- **Sistema:** Windows, macOS ou Linux.
- **Projeto de estudo:** uma pasta sem dados sensíveis.
- **Estratégia de modelo:** começar com `openrouter/free` e aprender a fixar uma variante `:free` depois.

> **Dica de economia:** um agente pode fazer várias chamadas em uma única tarefa. Uma solicitação sua não equivale necessariamente a uma única requisição ao modelo. Planeje antes, reduza contexto desnecessário e não dispare tarefas paralelas com a cota gratuita.

## Erros comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| “OpenCode é pago porque o modelo custa?” | Confundir agente com inferência | Use um modelo gratuito e monitore quotas |
| `node` não é reconhecido | Node ausente ou terminal aberto antes da instalação | Instale o LTS e reabra a IDE; ou pule os labs por enquanto |
| O terminal abre em outra pasta | Nenhuma pasta de projeto está aberta | Abra a pasta do projeto antes de criar o terminal |
| Cursor/Antigravity não lista o modelo do OpenRouter | O seletor nativo não controla o OpenCode | Escolha o modelo dentro do OpenCode com `/models` |
| Cota acabou depois de poucas tarefas | Agentes fazem múltiplas chamadas | Reduza escopo, aguarde a renovação e consulte `/api/v1/key` |

## Checklist final

- [ ] Sei explicar a diferença entre IDE, OpenCode, OpenRouter e modelo.
- [ ] Entendi que o processamento ocorre na nuvem e não é 100% privado ou offline.
- [ ] Sei que o plano gratuito tem limites de requisições e disponibilidade.
- [ ] Escolhi uma IDE e um projeto de estudo sem segredos.
- [ ] Abri o terminal integrado e confirmei a pasta atual.
- [ ] Executei o diagnóstico ou anotei por que o Node ainda será instalado.

---

**Próximo passo:** no M1, você criará uma chave do OpenRouter, consultará modelos realmente gratuitos e fará a primeira chamada de teste sem gastar créditos.
