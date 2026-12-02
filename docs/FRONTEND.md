# Frontend web do JurisAgent

A interface web simplifica o uso do agente sem exigir acesso direto às abas da planilha.

## Arquivos

- `src/webapp.gs`: servidor Apps Script da interface.
- `src/Interface.html`: frontend responsivo.

## Funcionalidades

- informar o pedido;
- executar o modo atual;
- visualizar o resultado;
- aprovar tarefas por seleção;
- gerar relatório somente com tarefas aprovadas;
- consultar as últimas operações.

## Instalação

1. Copie todos os arquivos JavaScript para o projeto Apps Script da planilha.
2. Copie `src/Interface.html` como um arquivo HTML chamado `Interface`.
3. Execute `preparar` pela planilha uma vez.
4. Em Apps Script, clique em **Implantar → Nova implantação**.
5. Selecione **Aplicativo da Web**.
6. Execute como **eu**.
7. Defina acesso conforme a necessidade, preferencialmente a usuários autorizados.
8. Copie a URL publicada e abra no navegador.

## Segurança

- Recomendado acessar somente com conta Google autorizada.
- Não publicar com acesso público enquanto houver chave Gemini armazenada.
- O frontend mantém todas as limitações do núcleo: somente C001 e aprovação humana.
- O modo REAL cria documentos somente após confirmação interna da função `gerarRelatorio`.
