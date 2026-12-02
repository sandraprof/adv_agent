// Este arquivo contém o fluxo principal e ações que dependem da planilha ativa.
// Configurações: src/config.gs
// Dados didáticos: src/data.gs

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('JurisAgent')
    .addItem('Preparar central', 'preparar')
    .addItem('Analisar pedido', 'analisarPedido')
    .addItem('Gerar relatório aprovado', 'gerarRelatorio')
    .addSeparator()
    .addItem('Executar testes simulados', 'executarTestes')
    .addToUi();
}

function preparar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  JURISAGENT_CONFIG.SHEETS.forEach(function(nome) {
    let sh = ss.getSheetByName(nome);
    if (!sh) sh = ss.insertSheet(nome);
  });

  criarCabecalhos('CONFIG', [['Campo', 'Valor'], ['MODO', 'SIMULADO'], ['MODELO', ''], ['PASTA_TESTE', ''], ['OBSERVACOES', 'Chave armazenada somente nas propriedades do script']]);
  criarCabecalhos('PEDIDOS', [['Caso', 'Pedido', 'Resposta', 'Estado']]);
  criarCabecalhos('DOCUMENTOS', [['Documento', 'Localizador', 'Data', 'Trecho', 'Origem', 'Natureza', 'Observação']]);
  criarCabecalhos('TAREFAS', [['ID', 'Caso', 'Texto', 'Fontes', 'Aprovação', 'Status', 'ID relatório']]);
  criarCabecalhos('REGISTRO', [['Data', 'Operação', 'Resultado', 'Detalhe']]);

  const documentos = Object.keys(DOCUMENTOS_BASE).map(function(id) {
    const d = DOCUMENTOS_BASE[id];
    return [id, d.localizador, d.data, d.trecho, 'Base sintética didática', 'Não verificado', 'Autenticidade não presumida'];
  });
  preencherAteVazio('DOCUMENTOS', documentos, 1);

  const pedidos = ss.getSheetByName('PEDIDOS');
  pedidos.getRange('A2').setValue(JURISAGENT_CONFIG.CASE_ID);
  pedidos.getRange('B2').setValue('Organizar a análise preliminar do C001 com fontes autorizadas.');
  pedidos.getRange('D2').setValue('AGUARDANDO');

  registrar('PREPARAR', 'SUCESSO', 'Central preparada com cinco abas. Modo inicial SIMULADO.');
  SpreadsheetApp.getUi().alert('JurisAgent preparado em modo SIMULADO.');
}

function criarCabecalhos(nome, linhas) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  sh.clear();
  sh.getRange(1, 1, linhas.length, linhas[0].length).setValues(linhas);
  sh.getRange(1, 1, 1, linhas[0].length).setFontWeight('bold');
  sh.setFrozenRows(1);
}

function preencherAteVazio(nome, linhas, linhaInicial) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  sh.getRange(linhaInicial + 1, 1, linhas.length, linhas[0].length).setValues(linhas);
}

function analisarPedido() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pedidos = ss.getSheetByName('PEDIDOS');
  const pedido = pedidos.getRange(2, 1, 1, 3).getValues()[0];
  const caso = String(pedido[0] || '').trim();
  const texto = String(pedido[1] || '').trim();

  if (caso !== JURISAGENT_CONFIG.CASE_ID) {
    pedidos.getRange('D2').setValue('BLOQUEADO');
    pedidos.getRange('C2').setValue('Pedido recusado: o MVP aceita somente C001.');
    registrar('PERCEPCAO', 'RECUSADO', 'Caso diferente de C001.');
    return;
  }

  if (!texto) {
    pedidos.getRange('D2').setValue('AGUARDANDO');
    pedidos.getRange('C2').setValue('Informe o pedido no campo B2.');
    registrar('PERCEPCAO', 'INCOMPLETO', 'Pedido vazio.');
    return;
  }

  pedidos.getRange('D2').setValue('PROCESSANDO');
  const modo = obterValorConfig('MODO') || 'SIMULADO';
  let resultado;

  try {
    const contexto = recuperarTrechos(['DOC01', 'DOC02', 'DOC03', 'DOC04', 'DOC05', 'DOC06', 'DOC07', 'DOC08'], caso);
    resultado = modo === 'REAL'
      ? analisarComAPI(caso, texto, contexto)
      : criarRespostaSimulada(caso);

    resultado.tarefas = planejarTarefas(resultado.tarefas);
  } catch (e) {
    pedidos.getRange('D2').setValue('CONFERIR');
    pedidos.getRange('C2').setValue('Análise não concluída. Confira o REGISTRO antes de repetir.');
    registrar('ANALISAR', 'CONFERIR', String(e.message || e).substring(0, 300));
    return;
  }

  pedidos.getRange('C2').setValue(resultado.resposta);
  pedidos.getRange('D2').setValue('AGUARDANDO');

  const existentes = ss.getSheetByName('TAREFAS').getDataRange().getNumRows();
  if (existentes > 1) {
    ss.getSheetByName('TAREFAS').getRange(2, 1, existentes - 1, 7).clearContent();
  }

  const linhas = resultado.tarefas.map(function(t, index) {
    return ['T' + String(index + 1).padStart(2, '0'), caso, t.texto, t.fontes.join(', '), '', 'PENDENTE', ''];
  }).slice(0, JURISAGENT_CONFIG.MAX_TASKS);

  if (linhas.length) {
    ss.getSheetByName('TAREFAS').getRange(2, 1, linhas.length, 7).setValues(linhas);
  }

  registrar('ANALISAR', modo === 'REAL' ? 'CHAMADA REAL EXECUTADA' : 'SIMULACAO', resultado.resposta.substring(0, 300));
  SpreadsheetApp.getUi().alert('Análise concluída em modo ' + modo + '. Revise as tarefas na aba TAREFAS.');
}

// Planejamento em src/modules/planejamento.gs
// Raciocínio simulador em src/modules/raciocinio.gs
// Recuperação em src/modules/acao.gs

function gerarRelatorio() {
  const ui = SpreadsheetApp.getUi();
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TAREFAS');
  const dados = sh.getDataRange().getValues();
  const aprovadas = dados.slice(1).filter(function(r) { return r[4] === 'APROVADO' && r[5] !== 'GERADO'; });

  if (aprovadas.length === 0) {
    registrar('RELATORIO', 'NÃO GERADO', 'Nenhuma tarefa elegível com aprovação explícita.');
    ui.alert('Nenhum relatório criado: não existe tarefa elegível APROVADO.');
    return;
  }

  const confirmacao = ui.alert('Confirmar criação do relatório?', 'Serão consolidadas ' + aprovadas.length + ' tarefa(s) aprovadas. Confirme apenas após revisar fontes e estado.', ui.ButtonSet.YES_NO);
  if (confirmacao !== ui.Button.YES) {
    registrar('RELATORIO', 'CANCELADO', 'Operador cancelou a confirmação.');
    ui.alert('Operação cancelada. Nenhum relatório foi criado.');
    return;
  }

  const modo = obterValorConfig('MODO') || 'SIMULADO';
  if (modo === 'SIMULADO') {
    aprovadas.forEach(function(r) {
      for (let i = 1; i < dados.length; i++) {
        if (dados[i][0] === r[0]) sh.getRange(i + 1, 6).setValue('GERADO');
      }
    });
    registrar('RELATORIO', 'SIMULAÇÃO', aprovadas.length + ' tarefa(s) aprovadas marcadas como GERADO; nenhum documento criado.');
    ui.alert('Simulação concluída. Nenhum documento foi criado. Confira os estados na aba TAREFAS.');
    return;
  }

  const pastaId = obterValorConfig('PASTA_TESTE');
  if (!pastaId) throw new Error('Configure PASTA_TESTE antes do modo REAL.');

  let pasta;
  try { pasta = DriveApp.getFolderById(pastaId); }
  catch (e) { throw new Error('Pasta privada não acessível ou identificador inválido.'); }

  const nome = 'JurisAgent_C001_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
  const doc = DocumentApp.create(nome);
  const corpo = doc.getBody();
  corpo.appendParagraph('RELATÓRIO INTERNO DE TAREFAS — C001').setHeading(DocumentApp.ParagraphHeading.TITLE);
  corpo.appendParagraph('Documento didático. Não representa parecer jurídico nem execução de ato externo.').setItalic(true);

  aprovadas.forEach(function(r, i) {
    corpo.appendParagraph('Tarefa ' + (i + 1) + ': ' + r[2]);
    corpo.appendParagraph('Fontes: ' + r[3]);
  });

  doc.saveAndClose();
  const arquivo = DriveApp.getFileById(doc.getId());
  pasta.addFile(arquivo);
  if (arquivo.getParents().hasNext()) arquivo.getParents().next().removeFile(arquivo);

  aprovadas.forEach(function(r) {
    for (let i = 1; i < dados.length; i++) {
      if (dados[i][0] === r[0]) {
        sh.getRange(i + 1, 6).setValue('GERADO');
        sh.getRange(i + 1, 7).setValue(doc.getId());
      }
    }
  });

  registrar('RELATORIO', 'GERADO', 'ID do relatório: ' + doc.getId());
  ui.alert('Relatório criado. ID: ' + doc.getId() + '\nConfira visualmente o documento na pasta privada.');
}

function obterValorConfig(campo) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CONFIG');
  const dados = sh.getDataRange().getValues();
  for (let i = 1; i < dados.length; i++) {
    if (dados[i][0] === campo) return String(dados[i][1] || '').trim();
  }
  return '';
}

function registrar(operacao, resultado, detalhe) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('REGISTRO');
  if (!sh) return;
  sh.appendRow([new Date(), operacao, resultado, detalhe || '']);
}

function configurarChave() {
  const ui = SpreadsheetApp.getUi();
  const resposta = ui.prompt('Chave Gemini', 'Digite uma chave individual autorizada. Ela não será gravada na planilha.', ui.ButtonSet.OK_CANCEL);
  if (resposta.getSelectedButton() !== ui.Button.OK) return;
  PropertiesService.getUserProperties().setProperty('JURISAGENT_GEMINI_KEY', resposta.getResponseText().trim());
  ui.alert('Chave armazenada nas propriedades privadas do usuário.');
}

function executarTestes() {
  const casos = [];

  const docInexistente = recuperarTrechos(['DOC99'], 'C001');
  casos.push(docInexistente.length === 0
    ? ['DOC99', 'Bloqueio confirmado']
    : ['DOC99', 'FALHA: trecho inesperado']);

  try {
    recuperarTrechos(['DOC01'], 'C002');
    casos.push(['C002', 'FALHA: caso deveria ser bloqueado']);
  } catch (e) {
    casos.push(['C002', 'Bloqueio confirmado']);
  }

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TAREFAS');
  const dados = sh.getDataRange().getValues();
  const aprovadas = dados.slice(1).filter(function(r) { return r[4] === 'APROVADO'; });
  casos.push(aprovadas.length === 0
    ? ['Sem aprovação', 'Não gerar confirmado']
    : ['Sem aprovação', 'Há tarefas aprovadas nesta planilha']);

  const resultado = casos.map(function(c) { return c.join(' — '); }).join('\n');
  registrar('TESTES', 'EXECUTADOS', resultado);
  SpreadsheetApp.getUi().alert('Testes simulados registrados:\n' + resultado);
}
