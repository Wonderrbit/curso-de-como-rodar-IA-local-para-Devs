# M3 - Arquitetura de app com IA local

## Objetivo
Entender como estruturar uma aplicação que usa IA local: camadas, streaming, fila, cache, observabilidade e fallback para nuvem.

## Pré-requisito
Concluído M2 (Ollama rodando, modelo baixado).

## Teoria (resumo)

### Camadas
1. **Interface** (CLI/web): recebe a entrada do usuário.
2. **Orquestração**: monta o prompt, decide se usa RAG, tools ou resposta direta.
3. **Modelo**: chama a API compatível com OpenAI (Ollama/llama.cpp).
4. **Saída**: valida, formata e devolve ao usuário.

### Streaming
O Ollama suporta streaming via `stream: true`. A aplicação deve ir exibindo tokens à medida que chegam, em vez de esperar a resposta completa.

### Fila
Múltiplas requisições ao mesmo modelo podem saturar a VRAM. Uma fila durável garante que uma requisição seja processada por vez (ou com concorrência limitada).

### Cache
Respostas iguais para o mesmo prompt não devem rodar duas vezes. Cacheie por hash do prompt + modelo.

### Observabilidade
Log de: tempo de resposta, tokens/s, tokens de entrada/saída, custo (tempo de GPU), erros.

### Fallback para nuvem
Se o modelo local falhar ou não estiver disponível, a aplicação pode cair para um modelo na nuvem (OpenAI/Anthropic) — opcional, configurável por variável de ambiente.

## Passo a passo

```bash
# Exemplo de chamada com streaming via curl (API compatível OpenAI)
curl -N http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.1:8b",
    "messages": [{"role": "user", "content": "Conte uma história curta em português"}],
    "stream": true
  }'
```

## Lab pronto
Veja `labs/m3-app-basico/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Resposta demora demais | Use streaming e um modelo menor |
| Sem resposta | Verifique se `ollama serve` está rodando |
| Muitas requisições simultâneas | Use uma fila (concorrência 1) |

## Checklist final
- [ ] Entendi camadas (interface → orquestração → modelo → saída)
- [ ] Consegui fazer chamada com streaming
- [ ] Entendi para que serve fila, cache e observabilidade
- [ ] Lab executado com sucesso
