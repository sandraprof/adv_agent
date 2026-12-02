# Ação e chamado de ferramentas

## Ferramentas permitidas

- `recuperarTrechos`: consulta somente DOC01–DOC08.
- `registrarTarefas`: cria tarefas na planilha.
- `registrar`: grava auditoria.
- `gerarRelatorio`: gera relatório somente após aprovação humana.

## Fronteira

O modelo não recebe acesso direto ao Drive, à planilha ou à execução livre de código. Nenhum protocolo ou ato externo é executado pelo agente.

## Implementação

- `src/modules/acao.gs`.
