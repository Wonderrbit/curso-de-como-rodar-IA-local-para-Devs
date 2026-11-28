# M0 - Mapa do território

## Objetivo
Entender o que é IA local, quando vale a pena rodar modelos na própria máquina, quais são os custos e implicações de privacidade.

## Pré-requisito
Nenhum. Este é o módulo de abertura.

## Teoria (resumo)
IA local = rodar modelos de linguagem (LLMs) no seu próprio computador, sem enviar dados para nuvem de terceiros (OpenAI, Anthropic, etc.).

Quando vale a pena:
- Privacidade: dados sensíveis não saem da sua máquina
- Sem custo por token (você paga apenas eletricidade/hardware)
- Funciona offline (após baixar o modelo)
- Controle total sobre o modelo e prompts

Quando NÃO vale a pena:
- Você não tem hardware adequado (pouca VRAM/RAM)
- Precisa do modelo mais avançado do mercado (geralmente só na nuvem)
- Quer zero manutenção

## Passo a passo
Copie e cole estes comandos no terminal:

```bash
# Verificar se o Docker está disponível (opcional)
docker --version

# Verificar se o Node está disponível
node --version

# Entrar no diretório do lab
cd labs/m0-check-hardware

# Instalar dependências
pnpm install

# Rodar o script de verificação de hardware
pnpm start
```

## Lab pronto
Veja `labs/m0-check-hardware/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| `pnpm: command not found` | Instale o pnpm: `npm install -g pnpm@9` |
| `node: command not found` | Instale o Node 20+ em https://nodejs.org |

## Checklist final
- [ ] Entendi o que é IA local
- [ ] Sei quando vale a pena vs nuvem
- [ ] Consegui rodar o `check-hardware` sem erro
- [ ] Recebi a recomendação de modelo para o meu hardware
