# M9 - Produção

## Objetivo
Empacotar a aplicação em Docker, atualizar modelos, monitorar e controlar custos de uma solução de IA local em produção.

## Pré-requisito
Concluído M2-M8.

## Teoria (resumo)

### Docker
Empacote a aplicação e o Ollama em containers para reprodução consistente. Use `docker compose` para orquestrar API + Ollama.

### Atualização de modelos
Novas versões de modelos são lançadas frequentemente. Tenha um processo para baixar (`ollama pull`) e testar antes de colocar em produção.

### Monitoramento
Monitore: tokens/s, taxa de erro, uso de VRAM/RAM, tempo de resposta, cache hit rate.

### Custos
IA local não custa por token, mas custa hardware (eletricidade, depreciação) e tempo de GPU. Controle o orçamento de tokens por usuário.

## Passo a passo

```bash
# Build da API
docker compose build

# Subir tudo
docker compose up -d

# Verificar saúde
curl http://localhost:3333/health
```

## Lab pronto
Veja `labs/m9-producao/README.md`.

## Erros comuns e como resolver
| Erro | Solução |
|------|---------|
| Container não sobe | Verifique o Dockerfile e as variáveis de ambiente |
| Ollama não acessível na API | Confirme que o serviço ollama está no docker compose |

## Checklist final
- [ ] Docker compose sobe API + Ollama
- [ ] Endpoint /health responde
- [ ] Processo de atualização de modelo documentado
- [ ] Monitoramento básico implementado
