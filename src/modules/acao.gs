function recuperarTrechos(ids, caso) {
  if (caso !== JURISAGENT_CONFIG.CASE_ID) throw new Error('Caso não autorizado.');
  const lista = Array.isArray(ids) ? ids : [ids];
  const encontrados = [];

  lista.slice(0, 8).forEach(function(id) {
    const chave = String(id || '').trim().toUpperCase();
    if (DOCUMENTOS_BASE[chave]) {
      encontrados.push({
        id: chave,
        caso: caso,
        localizador: DOCUMENTOS_BASE[chave].localizador,
        data: DOCUMENTOS_BASE[chave].data,
        trecho: DOCUMENTOS_BASE[chave].trecho
      });
    }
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
