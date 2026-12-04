# DevNotes — gabarito da camada de domínio

Esta é uma implementação de referência para a primeira etapa do M8, não a única solução possível.

## O que contém

- normalização de texto sem acentos e sem distinguir maiúsculas;
- criação e validação de notas;
- tags únicas e normalizadas;
- busca, favoritos e exclusão sem mutar a lista recebida;
- serialização e leitura defensiva de JSON;
- testes nativos com `node:test`.

## Rodar

A partir deste diretório:

```bash
npm test
npm run check
```

Ou, a partir da raiz do curso:

```bash
node --test labs/devnotes-gabarito/test/*.test.js
```

Não há dependências para instalar. IDs são gerados por `crypto.randomUUID()`; os testes injetam ID e data para obter resultados determinísticos.

## Como usar sem pular o aprendizado

1. Tente a Sessão 1 do M8 com o agente.
2. Rode e revise seus próprios testes.
3. Compare o contrato e os casos de borda com este gabarito.
4. Explique as diferenças antes de seguir para a interface.

A interface do DevNotes deve ser construída na Sessão 2 do módulo. Este gabarito propositalmente não entrega todo o trabalho do aluno.
