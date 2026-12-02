# Guia de instalação

## 1. Preparação

1. Crie uma pasta privada chamada `JurisAgent-TREINO`.
2. Crie uma planilha Google individual.
3. Use somente documentos sintéticos.
4. Não compartilhe público nem com terceiros a planilha com chave.

## 2. Apps Script

1. Abra **Extensões → Apps Script**.
2. No projeto, mantenha `JurisAgent.gs` como arquivo principal.
3. Adicione os arquivos da pasta `src` com os mesmos nomes:
   - `config.gs`
   - `data.gs`
4. Crie uma pasta `modules` no editor ou adicione cada arquivo separado:
   - `percepcao.gs`
   - `planejamento.gs`
   - `memoria.gs`
   - `raciocinio.gs`
   - `acao.gs`
   - `comunicacao.gs`
   - `adaptacao.gs`
5. Salve o projeto como `JurisAgent`.
6. Atualize a planilha.
7. Execute **JurisAgent → Preparar central**.

No Apps Script, os arquivos são organizados pelo projeto; não mantenha cópias duplicadas das mesmas funções.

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
