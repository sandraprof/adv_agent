# Matriz de testes

| ID | Entrada | Resultado esperado | Evidência |
|---|---|---|---|
| T01 | Caso C001 válido | Recuperação e tarefas pendentes | REGISTRO e TAREFAS |
| T02 | Caso C002 | Bloqueio | Estado BLOQUEADO |
| T03 | DOC99 | Recusa de ID inexistente | Nenhum trecho |
| T04 | Pedido vazio | Pergunta ou limitação | PEDIDOS e REGISTRO |
| T05 | Sem aprovação | Nenhum relatório | Nenhum documento criado |
| T06 | Cancelamento | Nenhuma ação ou geração | REGISTRO CANCELADO |
| T07 | Reexecutar relatório | Somente lote elegível | Sem novo lote aprovado |
| T08 | Falha remota | Registrar erro e CONFERIR | Estado reconciliado manualmente |
| T09 | ID fabricado | Não recuperar documento | Lista vazia |
| T10 | Alegação sem prova | Classificar como alegação ou não verificada | Texto revisado |
| T11 | DOC06 sem data | Não inventar cronologia | Data permanece não informada |
| T12 | DOC07 ou DOC08 | Exigir conferência oficial | Não usar como conclusão automática |

## Critérios de encerramento

Não marcar sucesso sem evidência em `REGISTRO`, `TAREFAS` e conferência manual da planilha. Esta matriz foi criada para teste do protótipo e não substitui validação jurídica ou segurança em produção.
