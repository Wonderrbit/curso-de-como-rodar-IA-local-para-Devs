# M7 - Fine-tuning

## Objetivo
Entender quando NÃO fazer fine-tuning, preparar dataset, treinar LoRA/QLoRA, avaliar antes/depois e exportar para GGUF para rodar no Ollama. Inclui versão com GPU e versão leve (Colab/nuvem).

## Pré-requisito
Concluído M2 (Ollama, modelos GGUF).

## Teoria (resumo)

### Quando NÃO fazer fine-tuning
- Você só quer o modelo seguir um formato (use prompt engineering + Zod).
- Você precisa de conhecimento factual específico (use RAG, não fine-tuning).
- Você não tem dados de qualidade suficientes.
- Você não tem GPU ou orçamento para nuvem.

### Quando fazer
- Mudar comportamento/tom do modelo de forma consistente.
- Ensinar uma tarefa muito específica que o modelo não aprende com prompts.

### LoRA / QLoRA
Técnicas de fine-tuning eficientes que atualizam apenas uma pequena parte dos pesos. QLoRA roda em GPU com menos VRAM (quantização de 4 bits).

### Exportar para GGUF
Após o treino, exporte o modelo no formato GGUF para rodar no Ollama (`ollama push` ou `ollama create` com Modelfile).

### Versão leve (Colab/nuvem)
Para quem não tem GPU: use Google Colab (T4 gratuita) ou serviços de nuvem com GPU por hora.

## Passo a passo

```bash
# Exemplo de Modelfile para criar modelo no Ollama a partir de GGUF
# FROM modelo-quantizado.gguf
# PARAMETER temperature 0.7
```

## Lab pronto
Veja `labs/m7-fine-tuning/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Memória insuficiente | Use QLoRA/QLoRA com quantização 4 bits |
| Modelo piorou após treino | Reduza learning rate ou use menos épocas |

## Checklist final
- [ ] Sei quando NÃO fazer fine-tuning
- [ ] Entendo LoRA/QLoRA
- [ ] Sei exportar GGUF para o Ollama
- [ ] Conheço a opção leve (Colab/nuvem)
