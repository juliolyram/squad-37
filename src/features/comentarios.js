// src/features/comentarios.js
// Comentários e respostas: verificação de texto e quem pode ver cada comentário.
// Um comentário com texto ofensivo fica "em revisão": só o autor vê, com um selo,
// até a moderação decidir. Cada comentário é { id, postId, paiId, autorId, autor, texto, ... }
// (paiId = id do comentário respondido; vazio quando é um comentário solto)

import {
  PALAVRAS_OFENSIVAS
} from '../data/comunidade.js';

import {
  DECISOES_APROVADAS,
  DECISOES_REMOVIDAS
} from '../data/atendimento.js';

import { formatarDataHora } from '../utils/formatacao.js';

import {
  lerColecao,
  inserir,
  atualizar,
  excluir
} from '../services/banco.js';

const ID_USUARIO_ATUAL = 'aluno-lucas-mendes';
const NOME_USUARIO_ATUAL = 'Lucas Mendes';

// ---------- Verificação de texto ----------

// Tira acentos e deixa tudo minúsculo para comparar palavras
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

// Diz se o texto tem alguma palavra da lista de ofensivas
export function textoOfensivo(texto) {
  const limpo = ' ' + normalizar(String(texto || '')).replace(/[^a-z0-9]+/g, ' ') + ' ';

  return PALAVRAS_OFENSIVAS.some(
    palavra => limpo.includes(' ' + palavra + ' ')
  );
}

// ---------- Quem vê cada comentário ----------

// Última decisão da moderação de cada item da fila geral: { idDoItem: 'Mantido' }
function decisoesDaModeracao() {
  const decisoes = {};
  const fila = lerColecao('filaModeracao');

  for (const item of Array.isArray(fila) ? fila : []) {
    if (item.id && item.decisao) {
      decisoes[item.id] = item.decisao;
    }
  }

  return decisoes;
}

// Estado de um comentário: 'normal', 'revisao' (só o autor vê) ou 'removido' (ninguém vê)
function estadoDoComentario(comentario, decisoes) {
  if (!comentario.moderacaoId) {
    return 'normal';
  }

  const decisao = decisoes[comentario.moderacaoId];

  if (DECISOES_APROVADAS.includes(decisao)) {
    return 'normal';
  }

  if (DECISOES_REMOVIDAS.includes(decisao)) {
    return 'removido';
  }

  // Sem decisão, ou encaminhado à coordenação: ainda em revisão
  return 'revisao';
}

function ehDoUsuarioAtual(comentario) {
  return comentario.autorId === ID_USUARIO_ATUAL ||
    comentario.autor === NOME_USUARIO_ATUAL;
}

// Comentários de um post que o usuário atual pode ver, com as respostas dentro de cada um.
// Devolve { lista, total } (total conta comentários e respostas visíveis)
export function comentariosVisiveis(postId) {
  const todos = lerColecao('comentarios');
  const decisoes = decisoesDaModeracao();
  const visiveis = [];

  for (const comentario of Array.isArray(todos) ? todos : []) {
    if (String(comentario.postId) !== String(postId)) continue;

    const estado = estadoDoComentario(comentario, decisoes);
    const pode = estado === 'normal' || (estado === 'revisao' && ehDoUsuarioAtual(comentario));

    if (pode) {
      visiveis.push({ ...comentario, emRevisao: estado === 'revisao', respostas: [] });
    }
  }

  // Resposta só aparece se o comentário respondido também aparece
  const lista = visiveis.filter(comentario => !comentario.paiId);

  for (const resposta of visiveis.filter(comentario => comentario.paiId)) {
    const pai = lista.find(comentario => comentario.id === resposta.paiId);
    if (pai) pai.respostas.push(resposta);
  }

  const total = lista.reduce((soma, comentario) => soma + 1 + comentario.respostas.length, 0);

  return { lista, total };
}

// ---------- Guardar ----------

// Item da fila de moderação para um comentário sinalizado
function itemDeModeracao(comentario) {
  return {
    id: comentario.moderacaoId,
    tipo: 'comentario',
    etiqueta: 'Sinalizado pela IA · linguagem ofensiva',
    variante: 'perigo',
    origem: 'comentário · enviado em ' + formatarDataHora(new Date().toISOString()),
    citacao: comentario.texto,
    detalhe: comentario.autor + ' · oculto até você decidir',
    acoes: [
      { rotulo: 'Manter publicado', decisao: 'Mantido', estilo: 'contorno-verde' },
      { rotulo: 'Remover', decisao: 'Removido', estilo: 'contorno-vermelho' },
      { rotulo: 'Encaminhar à coordenação', decisao: 'Encaminhado à coordenação', estilo: '' }
    ]
  };
}

// Cria um comentário (ou uma resposta, se vier o id do comentário "pai").
// Se o texto for ofensivo, o comentário entra na fila de moderação.
// Devolve true quando o comentário ficou em revisão.
export async function registrarComentario(postId, texto, paiId) {
  const id = 'comentario-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

  const comentario = {
    id,
    postId,
    paiId: paiId || null,
    autorId: ID_USUARIO_ATUAL,
    autor: NOME_USUARIO_ATUAL,
    texto,
    criadoEm: new Date().toISOString()
  };

  const sinalizado = textoOfensivo(texto);

  if (sinalizado) {
    comentario.moderacaoId = 'mod-' + id;
    await inserir('filaModeracao', itemDeModeracao(comentario));
  }

  try {
    await inserir('comentarios', comentario);
  } catch (erroOriginal) {
    if (sinalizado) await excluir('filaModeracao', comentario.moderacaoId);
    throw erroOriginal;
  }

  return sinalizado;
}

// Depois de editar um comentário: se o novo texto for ofensivo, ele volta para a revisão.
// Devolve true quando o comentário ficou em revisão.
export async function sinalizarEdicao(comentarioId, texto) {
  if (!textoOfensivo(texto)) return false;

  const comentario = lerColecao('comentarios').find(
    item => String(item.id) === String(comentarioId)
  );

  if (!comentario) return false;

  // Já está esperando decisão: não cria outro item na fila
  if (comentario.moderacaoId && decisoesDaModeracao()[comentario.moderacaoId] === undefined) {
    return true;
  }

  const moderacaoId = 'mod-' + comentario.id + '-' + Date.now();

  await inserir('filaModeracao', itemDeModeracao({ ...comentario, texto, moderacaoId }));
  await atualizar('comentarios', comentarioId, { moderacaoId });

  return true;
}

// Exclui o comentário, as respostas dele e os itens ainda não decididos da fila
export async function excluirComentario(comentarioId) {
  const todos = lerColecao('comentarios');
  const decisoes = decisoesDaModeracao();

  const apagar = todos.filter(
    item => String(item.id) === String(comentarioId) || String(item.paiId) === String(comentarioId)
  );

  for (const item of apagar) {
    await excluir('comentarios', item.id);

    if (item.moderacaoId && decisoes[item.moderacaoId] === undefined) {
      await excluir('filaModeracao', item.moderacaoId);
    }
  }
}
