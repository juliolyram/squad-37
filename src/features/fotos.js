// src/features/fotos.js
// Álbuns de fotos da escola.

import {
  ALBUNS as ALBUNS_INICIAIS
} from '../data/comunidade.js';

import {
  bancoConectado,
  lerColecao
} from '../services/banco.js';

import { irPara } from '../App.js';

import { pegar } from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

function obterAlbuns() {
  return bancoConectado()
    ? lerColecao('albuns')
    : ALBUNS_INICIAIS;
}

function criarDegrade(cores) {
  const paleta = Array.isArray(cores) && cores.length >= 2
    ? cores
    : ['#64748b', '#334155'];

  return (
    'linear-gradient(120deg, ' +
    paleta[0] +
    ', ' +
    paleta[1] +
    ')'
  );
}

export function montarFotos() {
  const albuns = obterAlbuns();
  const cartoes = [];

  for (let i = 0; i < albuns.length; i++) {
    const album = albuns[i];

    cartoes.push({
      indice: i,
      nome: album.nome,
      fotos: (album.fotos || 0) + ' fotos',
      fundo: 'background:' + criarDegrade(album.cores)
    });
  }

  listar(
    'lista-albuns',
    'tpl-cartao-album',
    cartoes
  );
}

export const acoesFotos = {
  'ver-album': function (cartao) {
    const albuns = obterAlbuns();
    const indice = Number(cartao.dataset.indice);
    const album = albuns[indice];

    if (!album) return;

    pegar('album-faixa').style.background =
      criarDegrade(album.cores);

    pegar('album-nome').textContent =
      album.nome || 'Álbum';

    pegar('album-meta').textContent =
      (album.fotos || 0) +
      ' fotos · álbum da escola';

    irPara('album');
  }
};