# Guia de instalação

## 1. Preparação

1. Crie uma pasta privada chamada `JurisAgent-TREINO`.
2. Crie uma planilha Google individual.
3. Use somente documentos sintéticos.
4. Não compartilhe público nem com terceiros a planilha com chave.

## 2. Apps Script

1. Abra **Extensões → Apps Script**.
2. Cole `src/JurisAgent.gs` no editor.
3. Salve o projeto como `JurisAgent`.
4. Atualize a planilha.
5. Execute **JurisAgent → Preparar central**.

## 3. Simulação

- `CONFIG!B2` deve ser `SIMULADO`.
- Revise `PEDIDOS!B2`.
- Execute **Analisar pedido**.
- Confira `TAREFAS` e `REGISTRO`.
- Marque duas linhas como `APROVADO`, deixando uma `PENDENTE`.
- Execute **Gerar relatório aprovado** e confirme.

## 4. Modo REAL

Somente após preparação:

1. Execute `configurarChave` no editor Apps Script.
2. Informe o identificador compatível em `CONFIG!B3`.
3. Informe o ID da pasta privada em `CONFIG!B4`.
4. Altere `CONFIG!B2` para `REAL`.
5. Execute o pedido e revise todas as respostas.
6. Confirme manualmente a criação do relatório.

## Falhas

- `401/403`: revisar autorização.
- `429`: revisar quota e aguardar.
- `5xx`: investigar a falha antes de repetir.
- Pasta inválida: verificar o ID e a visibilidade.
- Falha após criação: conferir Drive e REGISTRO antes de nova tentativa.

Nunca coloque a chave em uma célula, no código versionado ou em evidências.
