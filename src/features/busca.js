// Busca: esconde os cartões que não contêm o texto digitado
import { pegarTodos, exibir } from '../utils/dom.js';

export const acoesBusca = {
  'filtrar-conteudo': function (campoDeBusca) {
    const termo = campoDeBusca.value.toLowerCase();
    const cartoes = pegarTodos('.item-cartao, .item-aviso');

    for (const cartao of cartoes) {
      const texto = cartao.textContent.toLowerCase();
      exibir(cartao, texto.includes(termo));
    }
  }
};
