# Como Rodar IA de Graça na Sua IDE

**OpenCode + OpenRouter no VS Code, Cursor e Antigravity — do zero ao primeiro projeto com agentes de IA.**

Este é um curso-ebook prático, em português, para quem quer programar com IA sem assinar um plano pago. Você instala um agente open source, conecta uma chave do OpenRouter e escolhe modelos gratuitos. O caminho principal funciona no terminal integrado das três IDEs.

> **Grátis, sem letra miúda:** OpenCode é open source e o OpenRouter oferece modelos gratuitos com limites de uso. Isso não é IA local nem uso ilimitado: o código enviado ao modelo vai para a nuvem, e disponibilidade, quotas e catálogo podem mudar.

## Comece por aqui

- **Leitura interativa:** abra `site/index.html` no navegador.
- **Ebook em PDF:** abra `dist/como-rodar-ia-de-graca-na-sua-ide.pdf`.
- **Ebook em Markdown:** abra `dist/como-rodar-ia-de-graca-na-sua-ide.md`.
- **Setup rápido:** siga `course/03-opencode.md` depois de criar sua chave em `course/02-openrouter.md`.
- **Arquivos prontos:** use `templates/` e `labs/`.

## Mapa da trilha

| Módulo | O que você vai dominar | Entregável | Tempo |
|---|---|---|---|
| M0 | O que é realmente gratuito e como as peças se conectam | Diagnóstico do ambiente | 25 min |
| M1 | Conta, chave e modelos gratuitos no OpenRouter | Chave protegida + modelo escolhido | 30 min |
| M2 | Instalação e conexão do OpenCode V2 | Primeira resposta dentro do terminal | 35 min |
| M3 | OpenCode no VS Code | Primeira tarefa com contexto de arquivos | 35 min |
| M4 | O mesmo fluxo no Cursor e no Antigravity | Setup na IDE da sua preferência | 30 min |
| M5 | Configuração segura e econômica | `opencode.jsonc` pronto | 35 min |
| M6 | Prompts e fluxo profissional com agentes | Ciclo planejar → executar → testar → revisar | 45 min |
| M7 | Privacidade, quotas e resolução de erros | Checklist de operação segura | 35 min |
| M8 | Projeto final guiado | App DevNotes criado com IA e testes | 60 min |
| Bônus | Cola, galeria de prompts e fontes oficiais | Referência rápida | consulta |

**Carga estimada:** 5h30 de trilha principal, no seu ritmo.

## O que torna este curso diferente

- Caminho universal pelo terminal integrado: menos dependência de extensões e de recursos pagos das IDEs.
- Comandos separados para Windows, macOS e Linux quando necessário.
- Catálogo de modelos consultado ao vivo, sem prender o curso a um modelo que pode sair do ar.
- Dois caminhos gratuitos: `openrouter/free` para começar e variantes `:free` para ter previsibilidade.
- Configuração V2 com segredos fora do arquivo e permissões explícitas.
- Laboratórios sem dependências externas, prompts copiáveis, critérios de aceite e checklists.
- Site offline, responsivo, com busca, cópia de código, progresso e checklists persistentes.

## Estrutura

```text
curso-ia-gratis-na-ide/
├── course/          # capítulos-fonte em Markdown
├── labs/            # diagnóstico, consulta de modelos e projeto final
├── templates/       # configuração, regras e prompts prontos
├── scripts/         # build e validações do ebook
├── site/            # leitor interativo gerado
└── dist/            # ebook completo em Markdown e PDF
```

## Gerar novamente

Requer Node.js 20+ apenas para manter o material. A leitura do site não requer instalação nem servidor.

```bash
node scripts/build.mjs
node scripts/test.mjs
```

O PDF é gerado a partir da versão HTML por um navegador compatível com Playwright/Patchright.

## Aviso de atualização

Interfaces, comandos, modelos e quotas mudam. O conteúdo foi revisado com a documentação oficial em **30 de novembro de 2026** e ensina também como confirmar cada etapa nas fontes. Consulte os links no capítulo bônus antes de republicar o material.

Material educacional independente, sem vínculo com OpenCode, OpenRouter, Microsoft, Cursor ou Google.
