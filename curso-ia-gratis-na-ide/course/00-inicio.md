# Como Rodar IA de Graça na Sua IDE

## OpenCode + OpenRouter no VS Code, Cursor e Antigravity

**Um curso-ebook mastigado para sair do zero, conectar um agente de código e concluir um projeto real sem pagar assinatura de IA.**

**Edição 2026 · Nível iniciante · 5h30 de trilha prática · Windows, macOS e Linux**

---

### A promessa

Ao final deste livro, você terá um fluxo de desenvolvimento com IA funcionando dentro da IDE que já usa. Não será uma demonstração descartável: você saberá escolher modelos gratuitos, dar contexto ao agente, revisar alterações, rodar testes, proteger suas chaves e resolver os erros mais comuns.

Você não precisa ter placa de vídeo, baixar modelos gigantes nem entender de machine learning. O OpenCode roda na sua máquina; o modelo escolhido roda na nuvem do provedor conectado pelo OpenRouter.

> **A diferença que evita frustração:** este curso ensina IA gratuita **na IDE**, não IA **local**. Suas solicitações e os trechos de código enviados como contexto saem do computador. Para trabalho 100% offline e privado, use um runtime local como Ollama — assunto do curso “IA Local para Devs”.

### O que você vai construir

Na trilha principal, você vai configurar este caminho:

```text
VOCÊ → VS CODE / CURSOR / ANTIGRAVITY
         │
         │ terminal integrado + contexto do projeto
         ▼
      OPENCODE
         │ agente open source: lê, planeja, edita e testa
         │ conexão HTTPS com sua chave
         ▼
     OPENROUTER
         │ catálogo e roteamento entre provedores
         ▼
  MODELO GRATUITO
  openrouter/free ou um modelo com sufixo :free
```

No projeto final, você usará esse fluxo para criar o **DevNotes**, um pequeno gerenciador de notas técnicas com busca, favoritos, persistência e testes.

### Para quem é

- Pessoas desenvolvedoras iniciantes que querem usar IA sem mensalidade.
- Devs experientes que desejam testar um agente open source antes de assinar uma ferramenta.
- Estudantes que precisam de um ambiente reproduzível para aprender programação.
- Profissionais que usam VS Code, Cursor ou Antigravity e querem independência de fornecedor.

### Para quem não é

- Quem precisa de uso intensivo, previsível e sem limites em produção.
- Quem não pode enviar nenhum código ou dado para serviços externos.
- Quem espera que todo modelo gratuito execute qualquer tarefa com a mesma qualidade de um modelo pago de ponta.

> **Regra de ouro:** gratuito é excelente para aprender, experimentar e trabalhar em volume moderado. Não trate quota gratuita como garantia de disponibilidade para um sistema crítico.

### Antes de começar

Você precisa apenas de:

1. Um computador com Windows 10/11, macOS ou Linux.
2. Uma das três IDEs: VS Code, Cursor ou Google Antigravity.
3. Acesso à internet e uma conta no OpenRouter.
4. Um projeto de estudo. Não comece em um repositório crítico do trabalho.
5. Node.js 20+ somente para os laboratórios opcionais e para a manutenção deste ebook.

Não é necessário comprar créditos para seguir o caminho gratuito. Também não é necessário instalar extensões pagas.

### Como estudar cada módulo

Cada capítulo segue o mesmo formato:

- **Objetivo:** o que estará funcionando no final.
- **Mapa mental:** somente a teoria necessária.
- **Passo a passo:** ações e comandos copiáveis.
- **Laboratório:** uma entrega observável.
- **Erros comuns:** diagnóstico antes da frustração.
- **Checklist:** critério objetivo para avançar.

Faça os módulos M0, M1 e M2 na ordem. Depois escolha o capítulo da sua IDE: M3 para VS Code ou M4 para Cursor/Antigravity. Os módulos seguintes são comuns a todas elas.

### Dois caminhos, um resultado

| Caminho | Indicado para | Como funciona |
|---|---|---|
| **Rota universal** | Todas as IDEs e qualquer versão compatível | Execute `opencode` no terminal integrado da IDE |
| **Rota com extensão** | VS Code e forks em que a extensão esteja disponível | Instale a extensão oficial do OpenCode para atalhos e integração visual |

A rota universal não é um “plano B”. Ela é a base mais estável do curso: o agente é exatamente o mesmo, com os mesmos modelos, arquivos e comandos.

### Convenções usadas

Comandos com `$` representam Bash, macOS ou Linux. Não copie o cifrão:

```bash
$ opencode --version
```

Comandos com `PS>` representam PowerShell. Não copie o prefixo:

```powershell
PS> opencode --version
```

Textos entre `<maior e menor>` devem ser substituídos. Por exemplo, `<seu-projeto>` vira o nome real da sua pasta.

Comandos iniciados por `/`, como `/models`, são digitados **dentro da interface do OpenCode**, não no terminal do sistema.

### Compromisso com a verdade técnica

O catálogo e as regras de gratuidade mudam. Por isso, este livro não depende de uma lista fixa de “os dez melhores modelos gratuitos”. Você aprenderá a consultar o catálogo ao vivo e a confirmar limites na própria conta.

As instruções principais usam **OpenCode V2**. Quando a diferença for importante, haverá um aviso sobre V1. Não misture arquivos de configuração das duas versões.

### Uma última coisa

A IA pode editar arquivos e executar comandos. Você continua sendo a pessoa responsável pelo código. Leia o plano, aprove comandos com critério, confira o diff e exija testes. O objetivo não é apertar “aceitar tudo”; é trabalhar mais rápido **sem terceirizar o julgamento**.

---

**Próximo passo:** no M0, você vai entender exatamente onde cada ferramenta entra e verificar seu ambiente antes de instalar qualquer coisa.
