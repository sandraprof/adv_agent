# JurisAgent — MVP didático

Implementação baseada no manual `Advocacia_Inteligente_JurisAgent_IPIT.pdf`, limitada ao caso sintético C001.

## Estrutura

- `src/JurisAgent.gs`: núcleo Apps Script para planilha, recuperação, tarefas, aprovação e relatório.
- `docs/ARQUITETURA.md`: componentes, fluxo e limites.
- `docs/GUIA_INSTALACAO.md`: configuração da planilha e execução segura.
- `tests/MATRIZ_TESTES.md`: matriz de testes e resultados esperados.
- `appsscript.json`: configuração do projeto Apps Script.

## Instalação rápida

1. Criar uma planilha Google em conta individual autorizada.
2. Abrir **Extensões → Apps Script**.
3. Copiar todo o conteúdo de `src/JurisAgent.gs` para o editor.
4. Salvar e recarregar a planilha.
5. Executar **JurisAgent → Preparar central**.
6. Manter `CONFIG!B2 = SIMULADO`.
7. Revisar o pedido em `PEDIDOS!B2` e executar **Analisar pedido**.

## Modos

### SIMULADO
Não chama API nem cria documentos. Produz uma resposta fixa, registra tarefas pendentes e permite ensaiar estados.

### REAL
Exige:
- chave individual armazenada com `configurarChave`;
- identificador de modelo compatível com Gemini em `CONFIG!B3`;
- ID da pasta privada em `CONFIG!B4`;
- confirmação humana antes da criação do relatório.

A chave não deve ser digitada em células ou arquivos de evidência.

## Limites

- Somente o caso C001.
- Somente DOC01–DOC08 da base didática.
- Até três tarefas pendentes.
- Uma recuperação e um registro por execução.
- Nenhum protocolo, assinatura, envio ou consulta livre.
- A aprovação humana não substitui revisão profissional.
