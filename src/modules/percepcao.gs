function validarPedido(caso, texto) {
  if (caso !== JURISAGENT_CONFIG.CASE_ID) return 'CASO_BLOQUEADO';
  if (!texto) return 'PEDIDO_VAZIO';
  return 'VALIDO';
}
