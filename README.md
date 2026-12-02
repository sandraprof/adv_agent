# JurisAgent — MVP didático

Implementação baseada no manual `Advocacia_Inteligente_JurisAgent_IPIT.pdf`, limitada ao caso sintético C001 e alinhada aos componentes descritos pela IBM em “Componentes de agentes de IA”: percepção, planejamento, memória, raciocínio e decisão, ação e chamadas de ferramenta, comunicação e aprendizado/adaptação.

Fonte de referência: https://www.ibm.com/br-pt/think/topics/components-of-ai-agents

## Visão agêntica

O projeto não pretende executar um agente jurídico autônomo. Ele demonstra como os componentes agênticos podem operar com limites, fontes controladas e supervisão humana:

| Componente | Implementação no JurisAgent |
|---|---|
| Percepção e tratamento de entradas | Valida caso, pedido e configuração antes da análise. |
| Planejamento e decomposição | Divide a revisão em até três tarefas verificáveis. |
| Memória | Mantém contexto operacional nas abas da planilha e histórico em `REGISTRO`. |
| Raciocínio e decisão | Classifica documentos, limita inferências e evita conclusões definitivas. |
| Ação e chamado de ferramentas | Expõe somente recuperação de documentos, tarefas, registro e criação aprovada de relatório. |
| Comunicação | Mostra respostas, estados e orientações na planilha e na interface do Apps Script. |
| Aprendizado e adaptação | Os resultados são registrados e revisados por testes; o MVP não altera regras ou aprende automaticamente. |

## Capacitação para advogados

Este projeto inclui uma formação completa de 8 horas baseada no manual `Advocacia_Inteligente_JurisAgent_IPIT.pdf`.

A trilha ensina a:

- diferenciar chatbot, workflow e agente;
- compreender componentes agênticos, API, JSON e Harness;
- configurar fontes e ferramentas controladas;
- customizar prompts e tarefas sem remover controles;
- revisar documentos e referências jurídicas;
- testar falhas, riscos e aprovações humanas;
- demonstrar o MVP por evidências.

Consulte [`capacitacao/README.md`](capacitacao/README.md).

Documentos principais:

- [`capacitacao/PLANO-DOCENTE.md`](capacitacao/PLANO-DOCENTE.md)
- [`capacitacao/GUIA-PARTICIPANTE.md`](capacitacao/GUIA-PARTICIPANTE.md)
- [`capacitacao/ROTEIRO-LABORATORIOS.md`](capacitacao/ROTEIRO-LABORATORIOS.md)
- [`capacitacao/MAPA-18-PRACTICAS.md`](capacitacao/MAPA-18-PRACTICAS.md)
- [`capacitacao/slides/ROTEIRO-SLIDES.md`](capacitacao/slides/ROTEIRO-SLIDES.md)
- [`capacitacao/avaliação/RUBRICA-IPIT.md`](capacitacao/avaliação/RUBRICA-IPIT.md)

## Estrutura por responsabilidade

```text
src/
├── JurisAgent.gs             # Fluxo principal e integração com planilha
├── config.gs                 # Configuração e limites
├── data.gs                   # Documentos didáticos DOC01-DOC08
└── modules/
    ├── percepcao.gs          # Validação das entradas
    ├── planejamento.gs       # Decomposição em tarefas
    ├── memoria.gs            # Contexto curto da execução
    ├── raciocinio.gs         # Resposta e regras didáticas
    ├── acao.gs               # Recuperação e registro de tarefas
    ├── comunicacao.gs        # Mensagens e estados
    └── adaptacao.gs          # Propostas humanas de adaptação

docs/
├── README.md                 # Índice da documentação
├── ARQUITETURA.md            # Arquitetura geral
├── GUIA_INSTALACAO.md        # Instalação no Apps Script
└── componentes/              # Um arquivo por componente IBM

tests/
├── MATRIZ_TESTES.md          # Casos consolidados
└── casos/                    # Espaço para conjuntos específicos de testes

dados/
└── recursos/                 # Recursos de dados separados do código

capacitacao/
├── README.md                 # Visão geral da formação
├── PLANO-DOCENTE.md          # Cronograma e facilitação
├── GUIA-PARTICIPANTE.md      # Instruções e limites
├── ROTEIRO-LABORATORIOS.md   # Laboratórios práticos
├── MAPA-18-PRACTICAS.md      # Rastreabilidade das práticas
├── slides/                   # Roteiro visual
├── canvases/                 # Canvas do projeto
└── avaliação/                # Rubrica e pitch
```

- `appsscript.json`: configuração do projeto Apps Script.
- `src/webapp.gs`: backend da interface web.
- `src/Interface.html`: frontend responsivo.
- `docs/FRONTEND.md`: implantação do aplicativo web.

## Interface web simplificada

O frontend permite informar o pedido, visualizar o resultado, aprovar tarefas e solicitar o relatório sem trabalhar diretamente nas abas da planilha.

1. Adicione `src/Interface.html` ao Apps Script como arquivo HTML chamado `Interface`.
2. Copie `src/webapp.gs` para o projeto Apps Script.
3. Implante o projeto como **Aplicativo da Web**.
4. Acesse a URL publicada com uma conta autorizada.

Detalhes em `docs/FRONTEND.md`.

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

Não chama API externa nem cria documentos no Drive. Produz uma resposta didática fixa, registra tarefas pendentes e permite ensaiar estados.

### REAL

Exige:

- chave individual armazenada com `configurarChave`;
- identificador de modelo compatível com Gemini em `CONFIG!B3`;
- ID da pasta privada em `CONFIG!B4`;
- recuperação limitada aos documentos C001;
- confirmação humana antes da criação do relatório.

A chave não deve ser digitada em células ou arquivos de evidência.

## Política de segurança

- Somente o caso C001.
- Somente DOC01–DOC08 da base didática.
- Até três tarefas pendentes por análise.
- Uma recuperação e um registro por execução.
- Nenhum protocolo, assinatura, envio ou consulta livre.
- Nenhuma ação externa automática.
- Aprovação humana obrigatória para criação de documentos.
- O modelo não recebe acesso direto ao Drive, à planilha ou à execução livre de funções.
- A aprovação humana não substitui revisão profissional.

## Estados

- `AGUARDANDO`: aguardando revisão.
- `SIMULADO`: execução didática sem documento remoto.
- `PROCESSANDO`: análise ou chamada em andamento.
- `GERADO`: relatório criado.
- `CONFERIR`: verificar resultado após operação remota.
- `BLOQUEADO`: caso ou entrada não autorizada.
