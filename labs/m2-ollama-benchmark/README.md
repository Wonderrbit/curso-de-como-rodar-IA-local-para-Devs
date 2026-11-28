# Lab M2 - Ollama + benchmark de tokens/s

Instala e testa o Ollama com um modelo local, medindo tokens por segundo.

## Pré-requisito
- Ollama instalado e rodando (`ollama serve`)
- Um modelo baixado (`ollama pull llama3.2:3b` ou o recomendado pelo M1)

## Como rodar
```bash
pnpm install
pnpm start
```

O lab vai:
1. Listar modelos disponíveis no Ollama
2. Enviar um prompt de teste
3. Medir tokens por segundo
4. Exibir o resultado

## Como testar (sem Ollama real)
```bash
pnpm test
```

O teste valida a lógica de cálculo de tokens/s sem precisar do Ollama rodando.

Saída esperada: tempo de resposta, tokens gerados e tokens/s.
