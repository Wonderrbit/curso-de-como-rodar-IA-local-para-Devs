# M5 - MCP: servidor MCP com TypeScript

## Objetivo
Construir um servidor MCP (Model Context Protocol) com SDK TypeScript, com tools validadas por Zod, e conectar o modelo local. Exemplos: arquivos, SQLite, HTTP.

## Pré-requisito
Concluído M4 (Zod, saída estruturada).

## Teoria (resumo)

### O que é MCP
Protocolo padrão que permite que modelos de IA se conectem a ferramentas externas (bancos de dados, sistemas de arquivos, APIs) de forma padronizada.

### Servidor MCP
Expõe "tools" que o modelo pode chamar. Cada tool tem: nome, descrição, schema de entrada (Zod) e função de execução.

### Tools exemplos
- **arquivos**: ler/escrever arquivos locais (com confirmação humana para escrita).
- **SQLite**: consultar banco local (somente leitura por padrão).
- **HTTP**: fazer requisições a APIs externas (allowlist de domínios).

### Zod no MCP
Cada tool valida seus argumentos com Zod antes de executar, evitando que o modelo passe parâmetros inválidos.

## Passo a passo

```bash
# Instalar SDK MCP
pnpm add @modelcontextprotocol/sdk zod

# Criar servidor MCP (veja o lab)
```

## Lab pronto
Veja `labs/m5-mcp-servidor/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Tool não encontrada | Verifique se a tool foi registrada no servidor |
| Argumentos inválidos | Zod valida antes de executar; retorne erro amigável |

## Checklist final
- [ ] Servidor MCP rodando com pelo menos 3 tools
- [ ] Cada tool validada por Zod
- [ ] Modelo local consegue chamar as tools
