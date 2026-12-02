# Arquitetura do JurisAgent

## Fluxo

```mermaid
flowchart LR
  O[Operador] --> P[PEDIDOS]
  P --> H[Harness Apps Script]
  H --> M[Modelo Gemini]
  M -->|solicitação estruturada| H
  H -->|validação| B[Base DOC01-DOC08]
  B --> H
  H --> T[TAREFAS PENDENTES]
  T --> O
  O -->|APROVADO| R[Confirmação humana]
  R --> D[Google Docs privado]
```

## Componentes

- `PEDIDOS`: caso, pedido, resposta e estado.
- `MODEL`: geração textual em modo REAL.
- `HARNESS`: validação, limites e controle de estado.
- `BASE`: documentos sintéticos e referências oficiais didáticas.
- `TAREFAS`: propostas de revisão.
- `REGISTRO`: auditoria das operações.
- `DRIVE/DOCS`: criação supervisionada de relatório.

## Fronteiras

O modelo não recebe acesso ao Drive, ao editor da planilha ou à execução livre de funções. Apenas o código pode chamar a recuperação e o registro. O relatório não é oferecido ao modelo e exige confirmação manual.

## Limites

- Máximo de três chamadas ao modelo.
- Uma recuperação por operação.
- Um registro por operação.
- Máximo de três tarefas.
- Operação apenas para C001.
- Nenhuma ação externa automática.

## Estados

- `AGUARDANDO`: aguardando revisão.
- `SIMULADO`: execução didática sem documento remoto.
- `PROCESSANDO`: análise ou chamada em andamento.
- `GERADO`: relatório criado.
- `CONFERIR`: verificar resultado após operação remota.
- `BLOQUEADO`: caso ou entrada não autorizada.
