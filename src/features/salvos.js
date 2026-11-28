// src/features/salvos.js
// Publicações salvas pelo aluno. Cada registro guarda só o id do post e a coleção dele
// (publicacoes ou mural); o post em si continua na coleção de origem.

import {
  bancoConectado,
  lerColecao,
  inserir,
  excluir
} from '../services/banco.js';

import {
  POSTS_FEED,
  POSTS_MURAL
} from '../data/comunidade.js';

// Sem banco, os salvos ficam só na memória durante a sessão
let salvosEmMemoria = [];

export function lerSalvos() {
  if (!bancoConectado()) {
    return salvosEmMemoria;
  }

  const lista = lerColecao('salvos');
  return Array.isArray(lista) ? lista : [];
}

export function estaSalvo(idPost) {
  return lerSalvos().some(
    salvo => String(salvo.id) === String(idPost)
  );
}

// Salva a publicação se ainda não estava salva; se já estava, tira dos salvos.
// Devolve true quando ela ficou salva.
export async function alternarSalvo(idPost, colecao) {
  const jaSalvo = estaSalvo(idPost);

  if (!bancoConectado()) {
    if (jaSalvo) {
      salvosEmMemoria = salvosEmMemoria.filter(
        salvo => String(salvo.id) !== String(idPost)
      );
    } else {
      salvosEmMemoria.unshift({
        id: idPost,
        colecao,
        salvoEm: new Date().toISOString()
      });
    }
    return !jaSalvo;
  }

  if (jaSalvo) {
    await excluir('salvos', idPost);
  } else {
    await inserir('salvos', {
      id: idPost,
      colecao,
      salvoEm: new Date().toISOString()
    });
  }

  return !jaSalvo;
}

// Posts de uma coleção. Sem banco, usa os posts iniciais (com os mesmos ids do banco)
export function postsDaColecao(colecao) {
  if (bancoConectado()) {
    return lerColecao(colecao);
  }

  const iniciais = colecao === 'mural' ? POSTS_MURAL : POSTS_FEED;
  const prefixo = colecao === 'mural' ? 'mural-inicial-' : 'post-inicial-';

  return iniciais.map((item, indice) => ({
    ...item,
    id: item.id ?? prefixo + (indice + 1)
  }));
}

// Posts salvos, do mais recente para o mais antigo.
// Ignora os que não existem mais (por exemplo, o autor excluiu a publicação).
export function postsSalvos() {
  const salvos = [...lerSalvos()].sort(
    (a, b) => (Date.parse(b.salvoEm || '') || 0) - (Date.parse(a.salvoEm || '') || 0)
  );

  const posts = [];

  for (const salvo of salvos) {
    const colecao = salvo.colecao === 'mural' ? 'mural' : 'publicacoes';
    const post = postsDaColecao(colecao).find(
      item => String(item.id) === String(salvo.id)
    );

    if (post) {
      posts.push({ ...post, _colecaoOrigem: colecao });
    }
  }

  return posts;
}
