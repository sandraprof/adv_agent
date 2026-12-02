function comunicarResultado(pedidos, resposta, modo) {
  pedidos.getRange('C2').setValue(resposta);
  pedidos.getRange('D2').setValue('AGUARDANDO');
  SpreadsheetApp.getUi().alert('Análise concluída em modo ' + modo + '. Revise as tarefas na aba TAREFAS.');
}

function comunicarFalha(pedidos, motivo) {
  pedidos.getRange('D2').setValue('CONFERIR');
  pedidos.getRange('C2').setValue('Análise não concluída. Confira o REGISTRO antes de repetir.');
  registrar('COMUNICACAO', 'CONFERIR', String(motivo || '').substring(0, 300));
}
