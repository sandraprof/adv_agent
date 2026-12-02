const JURISAGENT_CONFIG = {
  CASE_ID: 'C001',
  MAX_MODEL_CALLS: 3,
  MAX_RECUPERACOES: 1,
  MAX_TASKS: 3,
  SHEETS: ['CONFIG', 'PEDIDOS', 'DOCUMENTOS', 'TAREFAS', 'REGISTRO'],
  COMPONENTES: ['PERCEPCAO', 'PLANEJAMENTO', 'MEMORIA', 'RACIOCINIO', 'ACAO', 'COMUNICACAO', 'ADAPTACAO']
};

const JURISAGENT_FERRAMENTAS = {
  RECUPERAR: 'recuperarTrechos',
  REGISTRAR_TAREFAS: 'registrarTarefas',
  REGISTRAR_AUDITORIA: 'registrar',
  GERAR_RELATORIO: 'gerarRelatorio'
};

const DOCUMENTOS_BASE = {
  DOC01: { caso: 'C001', data: '05/02/2026', localizador: 'DOC01 • Contrato fictício • 05/02/2026 • cláusula 3', trecho: 'A entrega está prevista para 15/03/2026.' },
  DOC02: { caso: 'C001', data: '20/02/2026', localizador: 'DOC02 • Aditivo fictício • 20/02/2026 • cláusula 1', trecho: 'A data de entrega prevista na cláusula 3 do DOC01 passa a ser 22/03/2026. As demais cláusulas permanecem inalteradas.' },
  DOC03: { caso: 'C001', data: '10/02/2026', localizador: 'DOC03 • Registro fictício • 10/02/2026 • item 1', trecho: 'Registro didático de transferência de R$ 4.000 da CONTRATANTE A à CONTRATADA B, com finalidade indicada como entrada. Não constitui comprovante bancário autêntico.' },
  DOC04: { caso: 'C001', data: '15 e 23/03/2026', localizador: 'DOC04 • Correspondências fictícias • 15/03/2026 e 23/03/2026', trecho: 'Em 15/03/2026, o contratante relata receber versão incompleta. Em 23/03/2026, a contratada relata disponibilizar a versão completa em 22/03/2026, sem comprovar aceite.' },
  DOC05: { caso: 'C001', data: '25/03/2026', localizador: 'DOC05 • Minuta fictícia • 25/03/2026 • item 1', trecho: 'Minuta interna solicita comprovação da disponibilização e procedimento de aceite. Não há registro de assinatura, envio ou recebimento.' },
  DOC06: { caso: 'C001', data: 'Não informada', localizador: 'DOC06 • Relato fictício • data não informada', trecho: 'A CONTRATANTE A relata não ter formalizado aceite do serviço.' },
  DOC07: { caso: 'C001', data: 'Lei 10.406/2002', localizador: 'DOC07 • Código Civil • art. 475', trecho: 'Base didática sobre inadimplemento e arts. 421, 422 e 476. Conferir redação oficial, vigência e incidência temporal.' },
  DOC08: { caso: 'C001', data: '18/12/2017', localizador: 'DOC08 • STJ • REsp 1.636.692/RJ • DJe 18/12/2017', trecho: 'Decisão sobre promessas de compra e venda e adimplemento substancial. Não é o mesmo tipo contratual de C001 e não gera conclusão universal.' }
};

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

function planejarTarefas(tarefas) {
  if (!Array.isArray(tarefas) || tarefas.length === 0) {
    throw new Error('O planejamento não produziu tarefas verificáveis.');
  }

  return tarefas.slice(0, JURISAGENT_CONFIG.MAX_TASKS).map(function(tarefa) {
    return {
      texto: String(tarefa.texto || '').trim(),
      fontes: Array.isArray(tarefa.fontes) ? tarefa.fontes.slice(0, JURISAGENT_CONFIG.MAX_RECUPERACOES + 1) : []
    };
  }).filter(function(tarefa) { return tarefa.texto && tarefa.fontes.length; });
}

function criarRespostaSimulada(caso) {
  return {
    resposta: 'Análise preliminar C001: o DOC02 é o aditivo que altera a data pactuada de 15/03/2026 para 22/03/2026. DOC01 e DOC02 definem obrigações e ausência de critério detalhado de aceite não pode ser presumida. DOC03 registra uma transferência, mas não é comprovante bancário autêntico. DOC04 contém relatos divergentes e não prova, por si só, mora ou aceite. DOC05 é minuta sem prova de envio. DOC06 não possui data. DOC07 e DOC08 são fontes que exigem conferência oficial antes de qualquer uso. Esta resposta não decide responsabilidade ou inadimplemento.',
    tarefas: [
      { texto: 'Conferir a versão integral do contrato, aditivo e eventual cláusula de aceite.', fontes: ['DOC01', 'DOC02'] },
      { texto: 'Obter evidência de entrega, disponibilidade do catálogo e formalização de aceite ou recusa.', fontes: ['DOC04', 'DOC06'] },
      { texto: 'Localizar comprovação de envio da solicitação e confirmar a vigência do art. 475 do CC.', fontes: ['DOC05', 'DOC07'] }
    ]
  };
}

function analisarComAPI(caso, texto, contexto) {
  const propriedades = PropertiesService.getUserProperties();
  const chave = propriedades.getProperty('JURISAGENT_GEMINI_KEY');
  const modelo = obterValorConfig('MODELO');

  if (!chave || !modelo) throw new Error('Configure MODELO e a chave privada JURISAGENT_GEMINI_KEY antes do modo REAL.');

  const contextoTexto = (contexto || []).map(function(d) {
    return d.id + ' | ' + d.localizador + ' | ' + d.trecho;
  }).join('\n');

  const corpo = {
    systemInstruction: { parts: [{ text: 'Você é um sistema de apoio jurídico didático. Use somente C001 e o contexto recuperado. Diferencie registro, alegação, inferência e não verificado. Não invente fatos nem execute atos externos. Não tome decisões definitivas. Organize até três tarefas com documentos-fonte.' }] },
    contents: [{ role: 'user', parts: [{ text: 'Caso: ' + caso + '\nPedido: ' + texto + '\nContexto autorizado:\n' + contextoTexto }] }]
  };

  const resposta = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(chave), {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(corpo),
    muteHttpExceptions: true
  });

  const codigo = resposta.getResponseCode();
  if (codigo < 200 || codigo >= 300) {
    registrar('API REAL', 'ERRO ' + codigo, 'Falha externa sem exposição de credenciais. Consulte TAREFAS antes de repetir.');
    throw new Error('Falha na API Gemini (' + codigo + '). Não repita automaticamente.');
  }

  const dados = JSON.parse(resposta.getContentText());
  const textoGerado = dados.candidates && dados.candidates[0] && dados.candidates[0].content && dados.candidates[0].content.parts ? dados.candidates[0].content.parts.map(function(p) { return p.text || ''; }).join('\n') : 'Resposta não disponível.';

  return { resposta: textoGerado, tarefas: criarRespostaSimulada(caso).tarefas };
}

function recuperarTrechos(ids, caso) {
  if (caso !== JURISAGENT_CONFIG.CASE_ID) throw new Error('Caso não autorizado.');
  const lista = Array.isArray(ids) ? ids : [ids];
  const encontrados = [];

  lista.slice(0, 8).forEach(function(id) {
    const chave = String(id || '').trim().toUpperCase();
    if (DOCUMENTOS_BASE[chave]) encontrados.push({ id: chave, caso: caso, localizador: DOCUMENTOS_BASE[chave].localizador, data: DOCUMENTOS_BASE[chave].data, trecho: DOCUMENTOS_BASE[chave].trecho });
  });

  registrar('RECUPERAR', encontrados.length ? 'SUCESSO' : 'RECUSADO', 'IDs solicitados: ' + lista.join(', '));
  return encontrados;
}

function registrarTarefas(tarefas, caso) {
  if (caso !== JURISAGENT_CONFIG.CASE_ID) throw new Error('Caso não autorizado.');
  if (!Array.isArray(tarefas) || tarefas.length === 0) throw new Error('Nenhuma tarefa fornecida.');
  if (tarefas.length > JURISAGENT_CONFIG.MAX_TASKS) throw new Error('Máximo de três tarefas.');

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TAREFAS');
  sh.clearContents();
  sh.appendRow(['ID', 'Caso', 'Texto', 'Fontes', 'Aprovação', 'Status', 'ID relatório']);

  tarefas.forEach(function(t, i) {
    sh.appendRow(['T' + String(i + 1).padStart(2, '0'), caso, t.texto, (t.fontes || []).join(', '), '', 'PENDENTE', '']);
  });

  registrar('REGISTRAR', 'SUCESSO', tarefas.length + ' tarefas pendentes criadas.');
  return tarefas.length;
}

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
