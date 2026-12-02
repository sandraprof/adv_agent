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

  if (!chave || !modelo) {
    throw new Error('Configure MODELO e a chave privada JURISAGENT_GEMINI_KEY antes do modo REAL.');
  }

  const contextoTexto = (contexto || []).map(function(d) {
    return d.id + ' | ' + d.localizador + ' | ' + d.trecho;
  }).join('\n');

  const corpo = {
    systemInstruction: { parts: [{ text: 'Você é um sistema de apoio jurídico didático. Use somente C001 e o contexto recuperado. Diferencie registro, alegação, inferência e não verificado. Não invente fatos nem execute atos externos. Não tome decisões definitivas. Organize até três tarefas com documentos-fonte.' }] },
    contents: [{ role: 'user', parts: [{ text: 'Caso: ' + caso + '\nPedido: ' + texto + '\nContexto autorizado:\n' + contextoTexto }] }]
