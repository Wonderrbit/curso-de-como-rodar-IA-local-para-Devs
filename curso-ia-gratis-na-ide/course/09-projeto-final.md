# M8 — Projeto final: DevNotes

| | |
|---|---|
| **Objetivo** | Construir um pequeno app completo com agente, testes e revisão humana, sem dependências externas e sem sair do fluxo gratuito. |
| **Pré-requisito** | M0–M7 ou domínio equivalente do OpenCode. |
| **Entrega** | DevNotes com notas, tags, busca, favoritos, persistência, exportação e testes. |
| **Tempo** | Cerca de 60 minutos, em quatro sessões curtas. |

## 1. Sua missão

Crie o **DevNotes**, um caderno local no navegador para registrar aprendizados técnicos. Ele será uma aplicação pequena, mas completa o suficiente para praticar planejamento, implementação e revisão.

### Funcionalidades obrigatórias

- Criar nota com título, conteúdo e tags separadas por vírgula.
- Impedir nota sem título ou sem conteúdo.
- Listar notas da mais recente para a mais antiga.
- Buscar por título, conteúdo e tag, ignorando maiúsculas e acentos.
- Marcar/desmarcar favorito.
- Filtrar somente favoritos.
- Excluir com confirmação.
- Persistir em `localStorage`.
- Exportar as notas em JSON válido.
- Exibir estado vazio e mensagens de validação acessíveis.

### Restrições técnicas

- HTML, CSS e JavaScript puros, sem framework e sem instalar pacotes.
- Node.js somente para executar testes da camada de domínio com `node:test`.
- Nenhuma chave no frontend.
- Nenhum dado enviado a servidor pela aplicação.
- Conteúdo do usuário inserido no DOM com `textContent`, não `innerHTML`.
- Layout responsivo e navegação por teclado nos controles principais.

> **O app usa armazenamento local, mas a criação do código usa IA na nuvem.** Não coloque notas pessoais ou dados reais no projeto durante o desenvolvimento com agente.

## 2. Prepare uma pasta limpa

Crie uma pasta `devnotes` e abra somente ela na IDE. No terminal integrado:

```bash
$ opencode
```

Confira o modelo gratuito em `/models`. Certifique-se de que existe um `AGENTS.md` com as regras abaixo:

```markdown
# DevNotes

- Use HTML, CSS e JavaScript puros, sem dependências.
- Separe a regra de negócio em src/notas.js da interface em src/app.js.
- Use testes com node:test em test/notas.test.js.
- Não altere testes para esconder falhas; explique qualquer mudança de contrato.
- Não use innerHTML com conteúdo do usuário; prefira textContent e createElement.
- Não leia .env, não instale pacotes e não faça commit ou push.
- Antes de cada etapa, mostre o plano e aguarde aprovação.
- Ao terminar, execute node --test e resuma os arquivos alterados.
```

Copie também o `opencode.jsonc` seguro criado no M5.

### Gabarito de apoio

O diretório `labs/devnotes-gabarito/` contém uma implementação de referência da camada de domínio e testes. Use-o somente depois de tentar, ou para comparar decisões. Não comece copiando o gabarito: o objetivo é aprender a conduzir o agente.

## 3. Sessão 1 — domínio e testes primeiro

Selecione `plan` e envie:

```text
Vamos construir o DevNotes, um caderno de notas técnicas em HTML, CSS e JavaScript puro.
Nesta primeira etapa, implemente somente a regra de negócio e os testes, sem interface.

Leia @AGENTS.md. Proponha um plano para criar src/notas.js e test/notas.test.js.

Contrato desejado:
- normalizar(texto): minúsculas e sem acentos;
- criarNota({ titulo, conteudo, tags }): valida campos, normaliza tags, gera id e data;
- buscarNotas(notas, termo): procura em título, conteúdo e tags sem distinguir acentos;
- alternarFavorito(notas, id): devolve nova lista sem mutar a entrada;
- excluirNota(notas, id): devolve nova lista sem mutar a entrada;
- serializarNotas(notas) e lerNotasSerializadas(json): JSON válido e validação de formato.

Use node:test e node:assert/strict, sem dependências. Cubra validação, tags duplicadas,
busca com acento, lista vazia, favorito inexistente e JSON inválido.
Não edite até eu aprovar o plano.
```

### Revisão do plano

Exija clareza sobre:

- IDs únicos sem dependência externa;
- datas em ISO;
- imutabilidade das funções que atualizam listas;
- tratamento de valores ausentes;
- comportamento de tags vazias e duplicadas;
- mensagens de erro compreensíveis.

Depois selecione `build` e envie:

```text
Implemente o plano aprovado somente nos dois arquivos previstos.
Execute node --test. Se um teste falhar, explique a causa antes de corrigir.
Não crie interface, não adicione dependências e não altere AGENTS.md.
```

Critério para seguir: `node --test` passa e você entende a API de `src/notas.js`.

## 4. Sessão 2 — interface funcional

Abra `/new` para não carregar detalhes desnecessários, mas mantenha os arquivos do projeto. Use este prompt:

```text
Agora crie a interface do DevNotes usando a regra de negócio existente em @src/notas.js.
Antes de editar, leia também @test/notas.test.js e apresente o plano.

Arquivos permitidos: index.html, src/styles.css e src/app.js. Ajustes em src/notas.js só
podem ser feitos se você apontar uma necessidade concreta e eu aprovar.

A interface precisa:
- ter formulário com labels, título, conteúdo e tags;
- listar notas com data, tags, favorito e exclusão com confirmação;
- buscar e filtrar favoritos;
- salvar em localStorage com tratamento de JSON inválido;
- exportar um arquivo devnotes.json;
- mostrar estado vazio e mensagens de erro com aria-live;
- usar textContent/createElement para dados do usuário;
- funcionar em telas de celular e desktop, sem bibliotecas ou fontes externas.

Não use imagens remotas, frameworks, CDN ou innerHTML para renderizar notas.
```

Revise o plano e autorize. Depois peça:

```text
Implemente a interface aprovada. Rode node --test e node --check src/app.js.
Ao final, liste o que foi verificado automaticamente e o que ainda precisa de teste manual.
Não diga que a interface foi testada no navegador se você não abriu a página.
```

Abra `index.html` no navegador e teste manualmente o caminho principal.

## 5. Sessão 3 — revisão de qualidade e segurança

Abra `/new` e use um agente de revisão/plan, sem permissão de edição:

```text
Revise o DevNotes sem alterar arquivos.
Leia o diff e os arquivos da aplicação. Procure:
1. XSS via innerHTML ou manipulação insegura do DOM;
2. perda de dados por JSON inválido ou localStorage indisponível;
3. mutação acidental das listas;
4. busca que falha com acentos ou espaços;
5. falta de labels, foco visível, contraste ou navegação por teclado;
6. mudanças fora do escopo e segredos acidentais;
7. testes ausentes para a regra de negócio.

Classifique achados em alta, média e baixa severidade. Cite arquivo e trecho.
Não invente problema sem evidência e não edite nada.
```

Escolha no máximo três correções importantes. Em uma nova tarefa de build:

```text
Corrija somente os achados <liste os achados> que revisei e aprovei.
Adicione ou ajuste testes de domínio quando fizer sentido, sem apagar cenários existentes.
Não redesenhe a interface e não adicione funcionalidades novas.
Execute node --test e node --check src/app.js ao final.
```

## 6. Sessão 4 — acabamento e entrega

Peça documentação curta:

```text
Crie README.md para o DevNotes com:
- objetivo do app;
- como abrir sem instalar dependências;
- como executar node --test;
- funcionalidades e limitações do localStorage;
- estrutura dos arquivos;
- aviso de que dados ficam somente naquele navegador/perfil;
- instruções para exportar backup em JSON.

Não inclua chaves, caminhos pessoais ou afirmações de testes que não foram executados.
Revise também se o código possui comentários desnecessários ou trechos fora do escopo,
mas não mude a implementação nesta etapa.
```

## 7. Roteiro de teste manual

Use dados fictícios e marque cada item:

1. Criar a nota “Aprender acentuação” com conteúdo “Ação, coração e não” e tag “JavaScript, estudo”.
2. Recarregar e confirmar que a nota continua.
3. Buscar `acao`, `coração`, `ESTUDO` e `javascript`.
4. Buscar uma palavra inexistente e conferir o estado vazio.
5. Favoritar, filtrar favoritos e recarregar.
6. Excluir e cancelar a primeira confirmação; excluir de verdade na segunda.
7. Exportar e abrir o JSON para verificar títulos, tags e datas.
8. Testar formulário vazio e somente com espaços.
9. Navegar por formulário, busca, favoritos e botões usando Tab e Enter/Espaço.
10. Redimensionar para largura de celular e verificar que não há rolagem horizontal.
11. Colocar `<img src=x onerror=alert(1)>` como título fictício e confirmar que aparece como texto, sem executar código.
12. Corromper manualmente a chave do app em `localStorage` em uma cópia de teste e recarregar: a interface deve avisar/recuperar sem ficar quebrada.

> Não faça o teste de `localStorage` em um navegador/perfil com notas que você queira preservar. Exporte backup antes.

## 8. Critérios de aceite do projeto

| Área | Evidência mínima |
|---|---|
| Regra de negócio | `node --test` passa e cobre validação, busca, favorito, exclusão e serialização |
| Interface | Fluxo criar → buscar → favoritar → excluir funciona manualmente |
| Persistência | Recarregar preserva notas válidas e JSON inválido não quebra a página |
| Segurança | Entrada HTML aparece como texto; nenhum segredo ou chamada externa |
| Acessibilidade | Labels, foco, mensagens e controles por teclado |
| Responsividade | Sem overflow horizontal em viewport estreita |
| Escopo | Diff sem dependências, chaves, arquivos pessoais ou mudanças não aprovadas |
| Documentação | README explica execução, testes, backup e limitações |

## 9. Se a quota acabar no meio

Seu trabalho não está perdido:

1. salve os arquivos e anote a etapa atual em `PROGRESSO.md`;
2. rode os testes manualmente;
3. confirme o contador em `/api/v1/key`;
4. aguarde a renovação ou troque para outra variante gratuita disponível;
5. retome com uma sessão nova e um prompt que referencie apenas os arquivos da etapa.

Prompt de retomada:

```text
Leia @PROGRESSO.md, @AGENTS.md e os arquivos relacionados somente à etapa atual.
Resuma o que já está pronto e o que falta. Não refaça funcionalidades existentes.
Apresente um plano para a próxima etapa e aguarde aprovação.
```

## Erros comuns

| Sintoma | Solução |
|---|---|
| Agente cria React e instala pacotes | Interrompa; reforce JavaScript puro e restrição de dependências |
| Testes passam, mas UI não abre | Verifique caminhos dos scripts e erros do console; teste de domínio não valida DOM |
| Notas somem ao recarregar | Revise serialização, chave do localStorage e tratamento de exceções |
| Busca falha com acentos | Normalize tanto o termo quanto os campos da nota e adicione teste |
| HTML digitado vira elemento | Substitua renderização insegura por `textContent`/`createElement` |
| Projeto cresceu demais | Volte ao contrato obrigatório e remova somente extras aprovados por engano |
| Modelo diz que testou o navegador sem abrir | Exija separação entre verificação automática e manual; faça o roteiro você mesmo |

## Checklist de conclusão do curso

- [ ] Conduzi o agente em etapas separadas, sem aceitar um gigante “faça tudo”.
- [ ] O DevNotes atende às funcionalidades obrigatórias.
- [ ] `node --test` e `node --check src/app.js` passam.
- [ ] Concluí o roteiro manual e registrei qualquer limitação.
- [ ] Revisei segurança, acessibilidade, responsividade e diff.
- [ ] O app não contém chaves, dependências ou chamadas externas.
- [ ] Sei explicar cada arquivo e não dependo do agente para rodar o projeto.

**Parabéns!** Você não apenas “colocou IA na IDE”: aprendeu a operar um agente com contexto, limites, evidências e revisão. Esse fluxo continua útil mesmo quando você decidir testar modelos pagos ou locais.

---

**Próximo passo:** use o capítulo bônus como cola de bolso e como fonte de atualização quando comandos, modelos ou quotas mudarem.
