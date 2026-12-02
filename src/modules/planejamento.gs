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
