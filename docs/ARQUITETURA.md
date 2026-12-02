# Arquitetura do JurisAgent

Este desenho aplica, com adaptações didáticas e jurídicas, os componentes descritos pela IBM para agentes de IA: percepção e tratamento de entradas, planejamento, memória, raciocínio e tomada de decisão, ação e chamada de ferramenta, comunicação e aprendizado/adaptação.

Referência: https://www.ibm.com/br-pt/think/topics/components-of-ai-agents

## Fluxo operacional

```mermaid
flowchart LR
  O[Operador humano] -->|pedido e aprovação| P[Percepção: PEDIDOS + CONFIG]
  P --> PL[Planejamento: decompor em tarefas]
  PL --> R[Raciocínio: validar caso e fontes]
  R --> MEM[Memória: planilha + REGISTRO]
  MEM --> T[Chamada controlada: recuperarTrechos]
  T --> B[Base DOC01-DOC08]
  B --> C[Comunicação: resposta e tarefas]
  C --> O
  O -->|APROVADO| A[Ação: gerar relatório]
  A --> D[Google Docs privado]
```

## Componentes agênticos

### Percepção e tratamento de inputs

- Valida a entrada em `PEDIDOS!A2` e `PEDIDOS!B2`.
- Consulta o modo e os identificadores em `CONFIG`.
- Normaliza textos e identifica casos não autorizados.
- Interpreta conteúdo didático como registro, alegação, inferência ou fato não verificado.

Implementações principais: `analisarPedido`, `obterValorConfig` e validação de `C001`.

### Planejamento e decomposição de tarefas

- Divide o pedido em até três tarefas verificáveis.
- Associa cada tarefa aos documentos autorizados.
- Impede a criação automática de ações externas.
- Mantém dependências explícitas: evidência, fonte e aprovação humana.

Implementações principais: `criarRespostaSimulada` e `registrarTarefas`.

### Memória

- **Curto prazo:** valores da execução, pedido atual e conteúdo recuperado.
- **Longo prazo da sessão:** abas `PEDIDOS`, `TAREFAS`, `DOCUMENTOS` e `REGISTRO`.
- Não usa aprendizado persistente automático nem base vetorial.
- A memória não altera os documentos-base nem persiste conclusões jurídicas.

### Raciocínio e tomada de decisões

- Usa regras determinísticas e validações explícitas.
- Diferencia fontes sintéticas de fontes oficiais.
- Não presume assinatura, envio, recebimento, mora ou responsabilidade.
- O modo REAL pode usar Gemini, mas recebe instrução de não decidir definitivamente.
- Uma tarefa só resulta em relatório depois de aprovação explícita.

Implementações principais: `criarRespostaSimulada`, `analisarComAPI` e `gerarRelatorio`.

### Ação e chamado de ferramentas

O agente pode chamar somente ferramentas controladas:

- `recuperarTrechos`: consulta documental autorizada;
- `registrarTarefas`: organiza a revisão;
- `registrar`: grava a auditoria;
- `gerarRelatorio`: cria documento somente após confirmação humana.

O modelo não recebe acesso ao Drive, ao editor da planilha ou à execução livre de funções.

### Comunicação

- Apresenta resposta e tarefas na planilha.
- Registra operações e erros em `REGISTRO`.
- Exibe mensagens claras em modo SIMULADO e REAL.
- Solicita confirmação antes de ações com efeito externo.

### Aprendizado e adaptação

Nesta versão didática, não há treinamento ou atualização automática de parâmetros. A adaptação ocorre por:

- revisão humana das tarefas;
- registro de sucessos e falhas;
- testes controlados de casos negativos;
- ajuste deliberado do código e da configuração por um responsável.

Esse limite evita que o sistema aprenda comportamento inadequado sem supervisão.

## Fronteiras

- Caso permitido: somente C001.
- Documentos permitidos: somente DOC01–DOC08.
- Máximo de três chamadas ao modelo por execução.
- Uma recuperação por operação.
- Um registro por operação.
- Máximo de três tarefas por análise.
- Nenhuma ação automática fora da planilha ou pasta autorizada.
- Aprovação humana não substitui revisão profissional.

## Estados

- `AGUARDANDO`: aguardando revisão humana.
- `SIMULADO`: execução didática sem documento remoto.
- `PROCESSANDO`: análise ou chamada em andamento.
- `GERADO`: relatório criado.
- `CONFERIR`: verificar resultado após operação remota.
- `BLOQUEADO`: caso ou entrada não autorizada.
