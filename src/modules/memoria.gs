function obterContextoDaExecucao(pedidos) {
  if (!pedidos) return null;
  return {
    caso: String(pedidos.getRange('A2').getValue() || '').trim(),
    pedido: String(pedidos.getRange('B2').getValue() || '').trim(),
    estado: String(pedidos.getRange('D2').getValue() || '').trim()
  };
}
