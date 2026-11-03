// src/features/busca.js
// Busca textual nos conteúdos atualmente exibidos.

import {
  pegarTodos,
  exibir
} from '../utils/dom.js';

export const acoesBusca = {
  'filtrar-conteudo': function (campoDeBusca) {
    const termo = campoDeBusca.value
      .trim()
      .toLocaleLowerCase('pt-BR');

    const cartoes = pegarTodos(
      '.item-cartao, .item-aviso, .cartao-moderacao'
    );

    for (const cartao of cartoes) {
      const texto = cartao.textContent
        .toLocaleLowerCase('pt-BR');

      exibir(
        cartao,
        termo === '' || texto.includes(termo)
      );
    }
  }
};