# M3 — IA dentro do VS Code

| | |
|---|---|
| **Objetivo** | Integrar o OpenCode ao fluxo do VS Code, usar seleção e arquivos como contexto e revisar o primeiro diff. |
| **Pré-requisito** | M2 concluído com o OpenCode respondendo no terminal. |
| **Entrega** | Uma alteração pequena, revisada e testada sem sair do VS Code. |
| **Tempo** | Cerca de 35 minutos. |

## 1. A instalação do VS Code não muda o agente

Baixe o VS Code em https://code.visualstudio.com/ e abra a pasta `meu-primeiro-agente` criada no M2.

Abra o terminal integrado:

- menu **Terminal → New Terminal**;
- atalho `Ctrl+\`` no Windows/Linux;
- atalho `Cmd+J` para mostrar o painel e então abrir/selecionar o terminal no macOS, conforme seus atalhos.

Confirme o diretório e inicie:

```bash
$ opencode
```

Se a conexão e o modelo já estavam configurados, você não precisa refazer a chave. A configuração é do OpenCode, não de uma janela específica da IDE.

## 2. Extensão oficial: útil, mas opcional

A documentação do OpenCode descreve extensão para VS Code e forks populares, com abertura em split terminal, contexto da seleção e atalhos para referências de arquivos.

Para procurar:

1. Abra **Extensions** com `Ctrl+Shift+X` ou `Cmd+Shift+X`.
2. Pesquise **OpenCode**.
3. Confira o publicador e o link do projeto antes de instalar; não instale uma extensão homônima desconhecida.
4. Reinicie o terminal integrado após instalar.
5. Continue executando `opencode` no terminal para iniciar a sessão.

Recursos descritos na documentação da extensão V1 incluem:

| Ação | Windows/Linux | macOS |
|---|---|---|
| Abrir/focar OpenCode em split | `Ctrl+Esc` | `Cmd+Esc` |
| Nova sessão | `Ctrl+Shift+Esc` | `Cmd+Shift+Esc` |
| Inserir referência de arquivo/linhas | `Alt+Ctrl+K` | `Cmd+Option+K` |

> **Compatibilidade sem promessa mágica:** a V2 evolui e a extensão pode não estar disponível no marketplace da sua versão. Se um atalho não existir, use a rota universal pelo terminal. Você não perde o agente, os modelos ou a capacidade de editar o projeto.

## 3. Dê contexto cirurgicamente

Abra `OLA.md` e selecione um parágrafo. Há três maneiras úteis de orientar o agente:

### Referencie um arquivo

Dentro do OpenCode, digite `@` e procure o arquivo:

```text
Revise @OLA.md. Melhore a clareza sem mudar o significado e sem criar outros arquivos.
Mostre primeiro o que pretende alterar.
```

### Referencie linhas

Na V2, a sintaxe de contexto permite indicar uma linha ou intervalo:

```text
Explique @OLA.md#1-8 e proponha um título mais específico. Não edite ainda.
```

### Use a seleção pela extensão

Quando a extensão estiver funcionando, selecione o trecho no editor e abra o OpenCode pelo atalho. Confirme no prompt se a referência foi anexada antes de assumir que o agente a recebeu.

> **Não diga apenas “arruma isso”.** Diga qual arquivo, qual comportamento e o que não deve mudar. Menos ambiguidade significa menos chamadas e menos retrabalho.

## 4. Faça o primeiro ciclo completo

Vamos adicionar um pequeno script para praticar edição e verificação.

No terminal do OpenCode, selecione o agente `plan` com `/agents` e envie:

```text
Quero adicionar um arquivo ola.js que imprime "Olá, IDE com IA!" e um teste simples
usando node:test, sem instalar dependências. Leia AGENTS.md se existir. Apresente um
plano com os arquivos e os comandos de verificação. Não edite enquanto estamos no plano.
```

Revise o plano. Um plano aceitável deve:

- criar poucos arquivos;
- usar somente recursos nativos do Node;
- separar a função da execução para facilitar teste;
- incluir `node --test` como verificação;
- não propor commit ou instalação global.

Troque para `build` com `/agents` e envie:

```text
Implemente exatamente o plano aprovado. Rode os testes e mostre um resumo dos arquivos
alterados. Não execute git commit nem git push.
```

## 5. Revise como desenvolvedor, não como espectador

No VS Code:

1. Abra a **Source Control** para ver os arquivos modificados.
2. Clique em cada arquivo e leia o diff.
3. Procure mudanças fora do plano.
4. Verifique se alguma chave ou caminho pessoal foi inserido.
5. Rode os testes você mesmo em outro terminal, se quiser confirmar:

```bash
$ node --test
```

Se algo estiver errado, peça uma correção específica:

```text
O plano pedia apenas ola.js e o teste, mas você alterou OLA.md. Desfaça somente essa
mudança em OLA.md, preserve os arquivos do teste e rode node --test novamente.
```

Para uma alteração recém-feita que precisa ser revertida como um todo, `/undo` pode ajudar. Ainda assim, revise o estado dos arquivos depois; desfazer não substitui controle de versão nem backup.

## 6. Organize a janela para trabalhar melhor

Um layout produtivo simples:

- editor à esquerda com o arquivo atual;
- OpenCode em um terminal à direita ou no painel inferior maximizado;
- Source Control aberta quando chegar a hora do diff;
- segundo terminal somente para comandos manuais.

Evite manter vários agentes apontando para os mesmos arquivos ao mesmo tempo. Além de consumir mais quota, isso aumenta conflitos e torna difícil saber quem alterou o quê.

## 7. Use o editor para prompts maiores

Para revisar ou escrever um prompt longo fora da caixa do terminal, configure o editor da sessão.

### macOS/Linux

```bash
$ export EDITOR="code --wait"
$ opencode
```

### Windows PowerShell

```powershell
PS> $env:EDITOR = "code --wait"
PS> opencode
```

Dentro do OpenCode, `/editor` abre o prompt no VS Code. Salve e feche a aba para voltar ao agente. A variável vale apenas para aquele terminal; não é obrigatória para o curso.

## Laboratório — uma entrega verificável

Conclua quando o projeto tiver:

```text
meu-primeiro-agente/
├── LEIA-ME.txt
├── OLA.md
├── ola.js
└── ola.test.js
```

Os nomes podem variar se o plano justificar, mas a entrega precisa atender:

- o script imprime a mensagem esperada;
- o teste usa `node:test` e não exige `npm install`;
- `node --test` passa no terminal integrado;
- o diff contém somente os arquivos planejados;
- nenhuma chave aparece em arquivo ou saída.

## Erros comuns

| Sintoma | Solução |
|---|---|
| A extensão não abre o agente | Confirme que `opencode` está no `PATH`, execute no terminal integrado e reinicie a IDE |
| O atalho abre outro painel | Há conflito de keybinding; use `opencode` no terminal ou personalize os atalhos |
| `@arquivo` não aparece | Abra o OpenCode na raiz correta e confirme se o arquivo existe dentro dela |
| O agente não vê a seleção | Anexe explicitamente com `@arquivo` e linhas; não dependa só da integração visual |
| Teste passa para o agente, mas falha para você | Compare pasta atual, versão do Node e comando; rode o mesmo comando manualmente |
| Diff enorme para tarefa pequena | Interrompa, use `/undo` se apropriado e recomece com escopo e restrições claros |

## Checklist final

- [ ] OpenCode funciona no terminal integrado do VS Code.
- [ ] Sei anexar um arquivo e um intervalo de linhas com `@`.
- [ ] Fiz um plano em `plan` antes da implementação em `build`.
- [ ] Revisei cada diff na interface do VS Code.
- [ ] Executei `node --test` e vi os testes passarem.
- [ ] Não dependo da extensão para usar o agente.

---

**Próximo passo:** no M4, você verá como repetir a configuração no Cursor e no Antigravity e como separar os recursos nativos dessas IDEs do fluxo OpenCode + OpenRouter.
