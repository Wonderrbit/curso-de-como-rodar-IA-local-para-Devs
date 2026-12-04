# Laboratórios

Scripts pequenos, sem dependências externas, para validar cada camada do setup. Eles não instalam programas e nunca imprimem sua chave.

Execute os comandos a partir da raiz de `curso-ia-gratis-na-ide/` com Node.js 20+.

| Script | Finalidade | Precisa de chave? |
|---|---|---|
| `verificar-setup.mjs` | Verificar sistema, Node, IDE/terminal e OpenCode | Não |
| `listar-modelos-gratis.mjs` | Consultar o catálogo público e filtrar modelos gratuitos | Não |
| `testar-openrouter.mjs` | Fazer uma chamada com `openrouter/free` | Sim |
| `verificar-limites.mjs` | Consultar uso e contador diário em `/api/v1/key` | Sim |

## Exemplos

```bash
node labs/verificar-setup.mjs
node labs/listar-modelos-gratis.mjs --tools
node labs/listar-modelos-gratis.mjs --tools --json
node labs/testar-openrouter.mjs
node labs/verificar-limites.mjs
```

A variável `OPENROUTER_API_KEY` só é necessária nos dois últimos scripts. Defina-a no terminal atual conforme o M1; não a coloque em arquivos versionados.

`devnotes-gabarito/` contém a referência da camada de domínio do projeto final. Para rodar seus testes:

```bash
node --test labs/devnotes-gabarito/test/*.test.js
```
