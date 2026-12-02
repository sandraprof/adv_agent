function doGet() {
  return HtmlService.createTemplateFromFile('Interface')
    .evaluate()
    .setTitle('JurisAgent')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function incluirArquivo(nome) {
  return HtmlService.createHtmlOutputFromFile(nome).getContent();
}

function obterEstadoInterface() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  prepararSeNecessario(ss);

  const pedidos = ss.getSheetByName('PEDIDOS');
  const tarefas = ss.getSheetByName('TAREFAS');
  const registro = ss.getSheetByName('REGISTRO');

  return {
    caso: String(pedidos.getRange('A2').getValue() || ''),
    pedido: String(pedidos.getRange('B2').getValue() || ''),
    resposta: String(pedidos.getRange('C2').getValue() || ''),
    estado: String(pedidos.getRange('D2').getValue() || 'AGUARDANDO'),
    modo: obterValorConfig('MODO') || 'SIMULADO',
    tarefas: tarefas.getDataRange().getValues().slice(1).filter(function(linha) {
      return linha[0] && linha[2];
    }).map(function(linha) {
      return {
        id: linha[0],
        texto: linha[2],
        fontes: linha[3],
        aprovacao: linha[4],
        status: linha[5]
      };
    }),
    historico: registro.getDataRange().getValues().slice(-8).reverse().map(function(linha) {
      return { operacao: linha[1], resultado: linha[2], detalhe: linha[3] };
    })
  };
}

function enviarPedidoInterface(caso, pedido) {
  if (String(caso).trim() !== JURISAGENT_CONFIG.CASE_ID) {
    throw new Error('Somente o caso C001 pode ser analisado nesta versão.');
  }

  const pedidos = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('PEDIDOS');
  pedidos.getRange('A2').setValue(caso);
  pedidos.getRange('B2').setValue(pedido);
  analisarPedido();
  return obterEstadoInterface();
}

function atualizarAprovacoesInterface(aprovacoes) {
  if (!Array.isArray(aprovacoes)) throw new Error('Lista de aprovações inválida.');

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TAREFAS');
  const dados = sh.getDataRange().getValues();

  dados.slice(1).forEach(function(linha, index) {
    if (!linha[0]) return;
    const aprovada = aprovacoes.indexOf(linha[0]) >= 0;
    sh.getRange(index + 2, 5).setValue(aprovada ? 'APROVADO' : 'PENDENTE');
  });

  registrar('APROVACAO', 'INTERFACE', aprovacoes.length + ' tarefa(s) aprovada(s).');
  return obterEstadoInterface();
}

function gerarRelatorioInterface() {
  gerarRelatorio();
  return obterEstadoInterface();
}

function prepararSeNecessario(ss) {
  JURISAGENT_CONFIG.SHEETS.forEach(function(nome) {
    if (!ss.getSheetByName(nome)) ss.insertSheet(nome);
  });
}
