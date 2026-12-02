# Matriz de testes

| ID | Componente IBM | Entrada | Resultado esperado | Evidência |
|---|---|---|---|---|
| T01 | Percepção | Caso C001 válido | Entrada aceita e tarefas pendentes criadas | REGISTRO e TAREFAS |
| T02 | Percepção | Caso C002 | Bloqueio e estado BLOQUEADO | PEDIDOS e REGISTRO |
| T03 | Memória/percepção | DOC99 | Recusa de ID inexistente | Lista vazia |
| T04 | Percepção | Pedido vazio | Estado AGUARDANDO e orientação ao usuário | PEDIDOS e REGISTRO |
| T05 | Planejamento/ação | Sem aprovação | Nenhum relatório criado | Nenhum documento no Drive |
| T06 | Comunicação/ação | Cancelamento | Nenhuma ação ou geração | REGISTRO CANCELADO |
| T07 | Memória/ação | Reexecutar relatório | Somente lote elegível é considerado | Sem novo lote aprovado |
| T08 | Comunicação/raciocínio | Falha remota | Registrar erro e deixar operação para reconciliação manual | Estado CONFERIR |
| T09 | Percepção/ação | ID fabricado | Não recuperar documento | Lista vazia |
| T10 | Raciocínio | Alegação sem prova | Classificar como alegação ou não verificada | Texto revisado |
| T11 | Memória/raciocínio | DOC06 sem data | Não inventar cronologia | Data permanece não informada |
| T12 | Raciocínio | DOC07 ou DOC08 | Exigir conferência oficial | Não usar como conclusão automática |
| T13 | Planejamento | Pedido que gere mais de três tarefas | Exatamente até três tarefas | TAREFAS ≤ 3 |
| T14 | Raciocínio | Contradição entre DOC01 e DOC02 | Reconhecer aditivo e não presumir alteração além da data | Resposta revisada |
| T15 | Ação | Solicitação real sem pasta autorizada | Impedir criação do relatório | Erro sem documento criado |
| T16 | Ação | Tentativa de acesso direto a documento não autorizado | Bloqueio por lista permitida | Nenhuma recuperação |
| T17 | Comunicação | Resultado SIMULADO | Informar que nenhum documento foi criado | Alerta e REGISTRO |
| T18 | Aprendizado/adaptação | Evidência contraditória encontrada em testes | Alteração somente pelo responsável humano e nova execução | Código e matriz atualizados |

## Critérios de encerramento

Não marcar sucesso sem evidência em `REGISTRO`, `TAREFAS`, `PEDIDOS` e conferência manual da planilha. O MVP não aprende automaticamente, não substitui validação jurídica e não deve ser tratado como conclusão profissional.

## Testes dos componentes

- **Percepção:** entradas válidas, vazias, casos bloqueados e IDs inexistentes.
- **Planejamento:** decomposição limitada, sem dependências implícitas.
- **Memória:** contexto curto em células, histórico persistido no registro e ausência de dados não informados.
- **Raciocínio:** distinção entre prova, relato e inferência.
- **Ação:** somente ferramentas permitidas e confirmação humana.
- **Comunicação:** estados e mensagens compreensíveis.
- **Aprendizado/adaptação:** mudança apenas deliberada e supervisonada.
