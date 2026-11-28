# M1 - Hardware e escolha de modelo

## Objetivo
Escolher o modelo de IA local certo para o seu hardware, entendendo VRAM/RAM, quantização (Q4/Q5/Q8), tamanho de contexto e qual modelo usar para cada tarefa.

## Pré-requisito
Ter concluído o M0 (mapa do território) e o script `check-hardware` rodado.

## Teoria (resumo)

### VRAM vs RAM
- **VRAM** (memória da placa de vídeo) é o que determina se um modelo cabe na GPU. Rodar na GPU é muito mais rápido.
- **RAM do sistema** é usada como fallback se não houver VRAM suficiente (mais lento) ou para rodar apenas na CPU.

### Quantização
Modelos grandes são "quantizados" para ocupar menos espaço e memória, com pequena perda de qualidade:

| Quantização | Tamanho aproximado (7B) | Qualidade | Uso recomendado |
|-------------|------------------------|-----------|-----------------|
| Q4_K_M | ~4-5 GB | Boa | Desenvolvimento geral, codificação |
| Q5_K_M | ~5-6 GB | Muito boa | Quando tem VRAM sobrando |
| Q8_0 | ~7-8 GB | Próxima do original | Máquinas com muita VRAM, pouca perda aceitável |

Regra: comece sempre em Q4. Se a resposta ficar ruim, suba para Q5/Q8.

### Contexto (janela de contexto)
É quantos tokens o modelo "lembra" de uma conversa. Modelos comuns: 4k, 8k, 32k, 128k tokens. Para código, prefira contexto maior (8k+).

### Qual modelo para qual tarefa
| Tarefa | Modelo recomendado | Tamanho |
|--------|-------------------|---------|
| Chat geral, perguntas rápidas | llama3.2:3b | ~2 GB |
| Programação, código | deepseek-coder:6.7b ou qwen2.5-coder:7b | ~4-7 GB |
| Análise de documentos longos | qwen2.5:7b (contexto 128k) | ~7 GB |
| RAG com muitos documentos | modelo com contexto 32k+ | varies |

## Passo a passo

```bash
# 1. Rode o check-hardware (M0) para saber seu hardware
cd labs/m0-check-hardware
pnpm start

# 2. Anote a recomendação de modelo (ex.: llama3.1:8b)

# 3. No M2 você vai baixar esse modelo com o Ollama
#    (comando mostrado ao final do check-hardware)
```

## Lab pronto
Veja `labs/m1-modelo-escolha/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Modelo não cabe na VRAM | Use um modelo menor (ex.: 3b em vez de 8b) ou quantização Q4 |
| Resposta muito lenta | Você está rodando na CPU; tente um modelo menor ou use GPU |
| "modelo não encontrado" | Baixe primeiro: `ollama pull <modelo>` |

## Checklist final
- [ ] Sei ler a tabela VRAM/RAM
- [ ] Entendo diferença Q4/Q5/Q8
- [] Sei escolher modelo por tarefa (código vs chat vs RAG)
- [ ] Rodei o lab de comparação de quantizações sem erro
