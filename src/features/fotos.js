// Álbuns de fotos da escola
import { ALBUNS } from '../data/comunidade.js';
import { irPara } from '../App.js';
import { pegar } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';

function criarDegrade(cores) {
  return 'linear-gradient(120deg, ' + cores[0] + ', ' + cores[1] + ')';
}

export function montarFotos() {
  const cartoes = [];
  for (let i = 0; i < ALBUNS.length; i++) {
    cartoes.push({
      indice: i,
      nome: ALBUNS[i].nome,
      fotos: ALBUNS[i].fotos + ' fotos',
      fundo: 'background:' + criarDegrade(ALBUNS[i].cores)
    });
  }
  listar('lista-albuns', 'tpl-cartao-album', cartoes);
}

export const acoesFotos = {
  // Clique em um álbum: preenche a tela do álbum e abre ela
  'ver-album': function (cartao) {
    const album = ALBUNS[Number(cartao.dataset.indice)];
    pegar('album-faixa').style.background = criarDegrade(album.cores);
    pegar('album-nome').textContent = album.nome;
    pegar('album-meta').textContent = album.fotos + ' fotos · álbum da escola';
    irPara('album');
  }
};
