# M2 - Instalar e rodar

## Objetivo
Instalar o Ollama e o llama.cpp, baixar modelos (GGUF, Hugging Face), expor a API compatível com OpenAI e fazer benchmark de tokens/s.

## Pré-requisito
Ter concluído o M1 e saber qual modelo baixar (saída do `check-hardware`).

## Teoria (resumo)

### Ollama
Ferramenta mais simples para rodar IA local. Gerencia download, execução e API compatível com OpenAI na porta 11434.

### llama.cpp
Alternativa mais avançada/leve, roda modelos GGUF diretamente, útil para integração própria e benchmark preciso.

### GGUF vs Hugging Face
- **GGUF**: formato pronto para o Ollama/llama.cpp (já quantizado).
- **Hugging Face**: repositório de modelos; baixe a versão `.gguf` se quiser usar localmente.

### API compatível com OpenAI
O Ollama expõe `http://localhost:11434/v1/chat/completions` e `http://localhost:11434/v1/models`, igual à OpenAI. Qualquer cliente OpenAI funciona.

## Passo a passo (copie e cole)

```bash
# 1. Baixe e instale o Ollama (Linux/macOS)
curl -fsSL https://ollama.com/install.sh | sh

# No Windows, baixe o instalador em https://ollama.com/download

# 2. Inicie o Ollama
ollama serve

# 3. Em outro terminal, baixe o modelo recomendado pelo check-hardware
# Exemplo (substitua pelo seu):
ollama pull llama3.1:8b

# 4. Rode o modelo
ollama run llama3.1:8b "Olá, você é um assistente local?"

# 5. Verifique a API compatível com OpenAI
curl http://localhost:11434/v1/models

# 6. Teste via API OpenAI
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.1:8b",
    "messages": [{"role": "user", "content": "Diga olá em português"}]
  }'

# 7. Benchmark de tokens/s (Ollama mostra isso automaticamente no final da resposta)
# Ou use o lab abaixo para medir com precisão
```

## Lab pronto
Veja `labs/m2-ollama-benchmark/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| `ollama: command not found` | Instale o Ollama primeiro (passo 1) |
| `connection refused` na porta 11434 | O Ollama não está rodando; execute `ollama serve` |
| `modelo não encontrado` | Execute `ollama pull <modelo>` antes de rodar |
| Sem GPU detectada | O Ollama usa CPU automaticamente; será mais lento |

## Checklist final
- [ ] Ollama instalado e rodando
- [ ] Modelo baixado com `ollama pull`
- [ ] API `localhost:11434/v1/models` responde
- [ ] Benchmark de tokens/s executado com sucesso
