# M4 - Saída estruturada e autonomia com Zod

## Objetivo
Validar a saída do modelo com Zod, fazer retry devolvendo o erro ao modelo, e construir um loop de agente com limites (máx. passos, orçamento de tokens, allowlist de tools, confirmação humana em ações destrutivas).

## Pré-requisito
Concluído M3 (arquitetura básica).

## Teoria (resumo)

### Saída estruturada com Zod
Modelos locais às vezes retornam texto mal formatado. Com Zod você define um schema e exige que o modelo devolva JSON válido. Se não der, você tenta novamente.

### Retry com erro devolvido ao modelo
Se a validação Zod falhar, você envia de volta para o modelo dizendo "seu JSON foi inválido por causa de X, corrija". Isso melhora muito a taxa de sucesso.

### Loop de agente com limites
- **Máx. passos**: evita loops infinitos (ex.: 10 passos).
- **Orçamento de tokens**: evita gastar toda a janela de contexto.
- **Allowlist de tools**: só permite tools que você explicitamente autorizou.
- **Confirmação humana**: antes de qualquer ação destrutiva (escrever arquivo, excluir, API externa), o agente deve pedir confirmação.

## Passo a passo

```bash
# Exemplo de schema Zod para saída estruturada
# (implementado no lab)
```

## Lab pronto
Veja `labs/m4-agente-zod/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Modelo não devolve JSON válido | Use retry com Zod e devolva o erro ao modelo |
| Loop infinito do agente | Limite o número de passos |
| Modelo chama tool não permitida | Use allowlist de tools |

## Checklist final
- [ ] Sei definir schema Zod para saída do modelo
- [ ] Implementei retry com erro devolvido ao modelo
- [ ] Agente respeita máx. passos e orçamento de tokens
- [ ] Ações destrutivas pedem confirmação humana
