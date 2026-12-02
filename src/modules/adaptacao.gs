// Nesta versão, adaptação significa revisão humana supervisionada.
// Não há atualização automática de modelos, parâmetros ou documentos-base.

function registrarAprendizadoSobRevisao(identificador, observacao) {
  if (!identificador || !observacao) throw new Error('Identificador e observação são obrigatórios.');
  registrar('ADAPTACAO', 'PROPOSTA HUMANA', identificador + ': ' + observacao);
  return 'Alteração registrada para revisão humana; nenhuma mudança automática foi aplicada.';
}
