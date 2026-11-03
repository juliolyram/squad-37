// Secretaria: pedidos recebidos (administração) e pedido de documentos (aluno)
import { PEDIDOS, DOCUMENTOS_SECRETARIA } from '../data/atendimento.js';
import { pegar } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { concluirAcao } from '../componentes/basicos.js';
import { descreverPedido } from '../utils/formatacao.js';

function mostrarPedidos(idLista, idModelo, pedidos) {
  const itens = [];
  for (const pedido of pedidos) {
    itens.push({ titulo: pedido.titulo, detalhe: descreverPedido(pedido, true) });
  }
  listar(idLista, idModelo, itens);
}

// Tela "Pedidos da Secretaria" (administração)
export function montarSolicitacoes() {
  pegar('qtd-analise').textContent = PEDIDOS.emAnalise.length;
  pegar('qtd-prontos').textContent = PEDIDOS.prontos.length;
  mostrarPedidos('lista-analise', 'tpl-pedido-analise', PEDIDOS.emAnalise);
  mostrarPedidos('lista-prontos', 'tpl-pedido-pronto', PEDIDOS.prontos);
}

// Tela "Secretaria" (aluno): lista de documentos que podem ser solicitados
export function montarSecretaria() {
  const itens = [];
  for (const nome of DOCUMENTOS_SECRETARIA) {
    itens.push({ nome: nome });
  }
  listar('lista-documentos', 'tpl-documento', itens);
}

export const acoesSolicitacoes = {
  'marcar-pronto': function (botao) {
    const linha = botao.closest('.item-aviso');
    const etiqueta = linha.querySelector('.etiqueta');
    etiqueta.className = 'etiqueta sucesso';
    etiqueta.textContent = 'Pronto para retirar';

    concluirAcao(botao, 'Família avisada');
  }
};
