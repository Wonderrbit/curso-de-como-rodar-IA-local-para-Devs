# M6 — Prompts e fluxo profissional

| | |
|---|---|
| **Objetivo** | Conduzir agentes com contexto preciso, critérios de aceite e um ciclo de verificação que economiza quota. |
| **Pré-requisito** | OpenCode configurado e `AGENTS.md` criado. |
| **Entrega** | Uma biblioteca pessoal de prompts e uma tarefa executada pelo ciclo completo. |
| **Tempo** | Cerca de 45 minutos. |

## 1. Prompt bom é especificação pequena

Um prompt fraco delega uma intenção ambígua:

```text
Melhora meu código.
```

Ele deixa o modelo decidir o arquivo, o significado de “melhorar”, o nível de mudança e até o critério de sucesso.

Um prompt útil define seis elementos:

1. **Objetivo:** o resultado observável.
2. **Contexto:** arquivos, comportamento e restrições.
3. **Escopo:** o que pode e o que não pode mudar.
4. **Critérios de aceite:** como saberemos que funcionou.
5. **Verificação:** comandos e testes esperados.
6. **Formato da entrega:** diff, resumo, explicação ou plano.

### A fórmula C.O.D.I.G.O.

Para lembrar em português:

- **C — Contexto:** qual projeto e quais arquivos?
- **O — Objetivo:** qual comportamento deve existir?
- **D — Delimitação:** o que está fora do escopo?
- **I — Inspeção:** quais testes e diffs devem ser verificados?
- **G — Graus de liberdade:** pode editar, instalar ou apenas propor?
- **O — Output:** como o resultado deve ser apresentado?

Não é necessário escrever um texto longo. É necessário remover as ambiguidades importantes.

## 2. O ciclo de quatro tempos

### Tempo 1 — Planejar

Use o agente `plan` para tarefas com múltiplos arquivos ou decisões.

```text
Contexto: este projeto usa JavaScript sem dependências e testes com node:test.
Objetivo: adicionar busca por texto às notas.
Leia @src/notas.js e @test/notas.test.js.
Proponha o menor plano possível, incluindo casos de acento, maiúsculas e texto vazio.
Não edite arquivos ainda. Indique quais arquivos pretende mudar e quais comandos vai rodar.
```

Revise o plano como revisaria uma proposta técnica:

- ele entendeu o comportamento atual?
- propõe arquivos demais?
- cobre entradas inválidas e regressões?
- escolheu uma dependência desnecessária?
- os testes realmente provam o requisito?

Corrija antes de implementar:

```text
O plano cria uma dependência externa, mas a restrição é usar apenas a stdlib.
Refaça somente essa parte e mantenha a API pública existente.
```

### Tempo 2 — Executar

Troque para `build` e autorize o plano revisado:

```text
Implemente o plano aprovado, sem ampliar o escopo.
Preserve a API pública e o estilo existente.
Não instale dependências, não faça commit e não altere configurações.
Se encontrar um requisito ambíguo, pare e pergunte antes de escolher por mim.
```

Acompanhe as ações. “Always allow” deve ser uma exceção para operações compreendidas, não um reflexo.

### Tempo 3 — Verificar

Peça evidências, não uma declaração genérica:

```text
Execute os testes relacionados e depois a suíte completa com node --test.
Se algo falhar, mostre a falha real antes de corrigir.
Não altere o teste apenas para fazer o erro desaparecer sem explicar a causa.
```

Rode os comandos você mesmo quando a mudança for importante. Testes verdes não eliminam a necessidade de revisar lógica e segurança.

### Tempo 4 — Revisar

Use uma sessão de leitura ou um agente sem permissão de edição:

```text
Revise o diff atual como um revisor rigoroso.
Procure regressões, casos de borda, vazamento de segredos e mudanças fora do escopo.
Não edite arquivos. Liste achados por severidade e cite arquivo e linha.
Se não houver achados, diga isso explicitamente e liste os riscos restantes.
```

Confira os achados antes de aceitar; o revisor também pode errar. O diff final e os testes continuam sendo sua responsabilidade.

## 3. Prompts copiáveis por situação

### Entender um repositório novo

```text
Explore o repositório sem editar arquivos.
Explique: como iniciar, onde fica a regra de negócio, quais comandos rodam os testes e
quais arquivos contêm configuração sensível. Cite os arquivos usados como evidência.
Não leia .env, chaves, dumps ou dados de produção. Faça no máximo 8 passos.
```

### Corrigir um bug com evidência

```text
O comportamento esperado é: <descreva>.
O comportamento atual é: <descreva>.
Passos para reproduzir: <passos>.
Leia @<arquivo> e os testes relacionados.
Primeiro proponha uma hipótese e um teste que reproduza o bug. Só depois corrija a causa,
sem remover o teste nem mudar comportamentos não relacionados.
```

### Criar uma feature pequena

```text
Implemente <feature> em @<arquivo>.
Escopo: apenas <detalhe>. Não altere a API pública nem adicione dependências.
Aceite: <três comportamentos observáveis>.
Verificação: crie testes para caminho feliz, entrada vazia e entrada inválida; rode node --test.
Antes de editar, mostre um plano curto e aguarde minha aprovação.
```

### Escrever testes sem mudar a implementação

```text
Analise @<arquivo> e crie testes para o comportamento atual em @<arquivo-de-teste>.
Não modifique a implementação.
Cubra caminho feliz, limites e erros. Evite testar detalhes internos que possam mudar.
Rode os testes e relate qualquer bug descoberto sem corrigi-lo ainda.
```

### Refatorar sem mudar comportamento

```text
Refatore apenas <função> em @<arquivo> para reduzir duplicação.
Não mude assinaturas públicas, mensagens de erro nem comportamento observável.
Antes e depois, rode @<comando-de-teste>.
Se precisar alterar outro arquivo, pare e explique por quê.
```

### Revisar segurança

```text
Revise o diff atual sem editar.
Procure exposição de segredos, injeção de comandos, caminhos fora do projeto, dependências
novas, validação ausente e operações destrutivas. Classifique por severidade e cite trechos.
Não execute comandos destrutivos para “provar” um problema.
```

### Pedir explicação didática

```text
Explique @<arquivo>#<inicio>-<fim> para uma pessoa iniciante.
Use um exemplo curto, aponte a entrada e a saída e destaque um erro comum.
Baseie-se apenas no código lido; se algo não estiver claro, marque como incerteza.
```

## 4. Economize chamadas sem prejudicar qualidade

### Uma tarefa por sessão

Misturar bug, refatoração e documentação cria histórico longo e aumenta a chance de alterações acidentais. Depois de concluir e revisar, use `/new`.

### Contexto em camadas

Comece com o arquivo principal e o teste. Só adicione outros arquivos quando houver uma pergunta concreta. Evite “leia todo o repositório” como primeiro prompt.

### Pare ciclos improdutivos

Se o agente repetir o mesmo erro duas vezes:

1. interrompa;
2. peça um diagnóstico da diferença entre hipótese e evidência;
3. reduza a tarefa;
4. ofereça a mensagem de erro completa, sem segredos;
5. troque de modelo gratuito se a limitação for de capacidade ou tool calling.

Não use “continue até funcionar” com quota limitada e permissões amplas.

### Peça lote pequeno, não fragmentação excessiva

Um prompt para cada linha desperdiça chamadas. Um prompt para reescrever o sistema inteiro desperdiça revisão. Busque entregas que você consegue inspecionar em 5–15 minutos.

## 5. Quando trocar de modelo

| Sinal | Ação |
|---|---|
| Resposta correta, mas lenta | Teste outra variante gratuita ou aceite a latência; não aumente tentativas |
| Ignora ferramentas | Confirme suporte a tools e use o Free Models Router |
| Perde restrições importantes | Reduza contexto, reescreva critérios e teste outro modelo |
| JSON/tool calls quebrados | Use modelo com melhor suporte declarado a ferramentas |
| Muita variação entre execuções | Fixe uma variante `:free` em vez do roteador |
| Endpoint saturado | Volte temporariamente a `openrouter/free` |

Ao comparar modelos, use o mesmo prompt, os mesmos arquivos e os mesmos testes. Trocar três variáveis ao mesmo tempo não ensina qual mudança ajudou.

## 6. Crie comandos reutilizáveis — opcional

O OpenCode permite comandos personalizados. Uma alternativa simples antes dessa etapa é manter `PROMPTS.md` no projeto e copiar os modelos.

Exemplo de entrada na configuração V2:

```jsonc
{
  "commands": {
    "revisar": {
      "description": "Revisar diff sem editar",
      "template": "Revise o diff atual sem editar. Liste problemas de corretude, segurança, escopo e testes, por severidade, com arquivo e linha."
    }
  }
}
```

Una esse objeto ao seu `opencode.jsonc`; não substitua as configurações anteriores. Consulte `/` para confirmar que o comando ficou disponível.

## Laboratório — compare prompt vago e prompt específico

Em um projeto descartável, faça duas sessões separadas.

### Sessão A

```text
Melhore o arquivo ola.js.
```

Não permita alterações; peça apenas o plano. Anote ambiguidades e quantidade de perguntas.

### Sessão B

```text
Em @ola.js, separe a geração da mensagem da impressão no console para torná-la testável.
Mantenha a saída exatamente igual a "Olá, IDE com IA!".
Não adicione dependências e não altere outros arquivos.
Crie um teste com node:test para a função que gera a mensagem.
Mostre o plano antes de editar e execute node --test ao concluir.
```

Compare os planos e escolha o que produz menos surpresas. Só então permita a implementação da Sessão B.

## Erros comuns

| Sintoma | Correção |
|---|---|
| O agente faz mais do que foi pedido | Defina escopo e proíba alterações fora dos arquivos planejados |
| Testes são alterados para passar | Exija reprodução antes da correção e revise o diff dos testes |
| Resposta diz “funciona” sem evidência | Peça comandos executados e resultados; rode-os manualmente |
| Cada tarefa esgota muitas requisições | Reduza contexto, pare loops e divida por entregas revisáveis |
| Modelo esquece uma regra antiga | Coloque regras estáveis no `AGENTS.md` e abra sessão nova por assunto |
| Revisão da IA contém falso positivo | Confira arquivo/linha e comportamento antes de corrigir |

## Checklist final

- [ ] Sei transformar um pedido vago em objetivo, escopo, aceite e verificação.
- [ ] Uso `plan` antes de mudanças complexas e `build` para executar.
- [ ] Anexo somente os arquivos necessários com `@`.
- [ ] Exijo testes e reviso o diff sem aceitar tudo automaticamente.
- [ ] Uso `/new` para separar assuntos e reduzir contexto.
- [ ] Sei interromper loops e quando trocar de modelo gratuito.
- [ ] Salvei pelo menos três prompts que pretendo reutilizar.

---

**Próximo passo:** no M7, você montará o escudo final: privacidade, limites, diagnóstico de erros e recuperação sem perder código nem credenciais.
