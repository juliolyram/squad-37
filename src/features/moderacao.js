// src/features/moderacao.js
// Fila de moderação e registro das decisões administrativas.

import {
  FILA_MODERACAO as FILA_INICIAL,
  RESUMO_SEMANA_MODERACAO
} from '../data/atendimento.js';

import {
  FILA_MODERACAO_PROFESSOR,
  RESUMO_SEMANA_MODERACAO_PROFESSOR
} from '../data/professor.js';

import {
  bancoConectado,
  lerColecao,
  substituirColecao
} from '../services/banco.js';

import {
  pegar,
  pegarTodos,
  exibir
} from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';
import { concluirAcao } from '../componentes/basicos.js';

import {
  sucesso,
  erro
} from '../utils/feedback.js';

// O professor modera a fila das turmas dele (coleção própria);
// a administração modera a fila geral.
let perfilAtual = 'administracao';

function nomeColecao() {
  return perfilAtual === 'professor'
    ? 'filaModeracaoProfessor'
    : 'filaModeracao';
}

function obterFila() {
  if (perfilAtual === 'professor') {
    const salva = bancoConectado()
      ? lerColecao('filaModeracaoProfessor')
      : [];

    return Array.isArray(salva) && salva.length > 0
      ? salva
      : JSON.parse(JSON.stringify(FILA_MODERACAO_PROFESSOR));
  }

  return bancoConectado()
    ? lerColecao('filaModeracao')
    : FILA_INICIAL;
}

// O número ao lado de "Moderação" no menu (só existe no menu do professor):
// conta os cartões que ainda têm botões de decisão.
function atualizarSelo() {
  const selo = pegar('selo-moderacao');

  if (!selo) return;

  const pendentes = pegarTodos('#fila-moderacao .acoes').length;

  selo.textContent = pendentes;
  exibir(selo, pendentes > 0);
}

function contarItens(tipo, fila) {
  if (tipo === 'todos') return fila.length;

  return fila.filter(item => item.tipo === tipo).length;
}

export function montarModeracao(perfil) {
  perfilAtual = perfil === 'professor' ? 'professor' : 'administracao';

  const fila = obterFila();

  for (const filtro of pegarTodos('.filtro')) {
    const contador = filtro.querySelector('.contagem');

    if (contador) {
      contador.textContent = contarItens(
        filtro.dataset.tipo,
        fila
      );
    }
  }

  const cartoes = fila.map(item => ({
    tipo: item.tipo,
    etiqueta: item.etiqueta,
    variante: item.variante,
    origem: item.origem,
    citacao: item.citacao,
    detalhe: item.detalhe,
    certeza: item.certeza,
    certezaTexto:
      item.certeza !== undefined
        ? item.certeza + '%'
        : '',
    largura:
      item.certeza !== undefined
        ? 'width:' + item.certeza + '%'
        : '',
    acoes: item.acoes || []
  }));

  listar(
    'fila-moderacao',
    'tpl-moderacao',
    cartoes
  );

  // Itens já decididos aparecem como concluídos (e não com os botões de novo).
  const cartoesNaTela = pegarTodos('#fila-moderacao .cartao-moderacao');

  fila.forEach((item, indice) => {
    const grupo = cartoesNaTela[indice]?.querySelector('.acoes');

    if (item.decisao && grupo) {
      concluirAcao(grupo, item.decisao);
    }
  });

  const resumo = perfilAtual === 'professor'
    ? RESUMO_SEMANA_MODERACAO_PROFESSOR
    : RESUMO_SEMANA_MODERACAO;

  const indicadores = resumo.map(
    numero => ({
      valor: numero[0],
      rotulo: numero[1]
    })
  );

  listar(
    'resumo-semana',
    'tpl-indicador',
    indicadores
  );

  atualizarSelo();
}

export const acoesModeracao = {
  'decidir-moderacao': async function (botao) {
    const cartao = botao.closest('.cartao-moderacao');

    if (!cartao) return;

    const decisao = botao.dataset.decisao;
    const cartoes = Array.from(
      pegarTodos('.cartao-moderacao')
    );

    const indice = cartoes.indexOf(cartao);

    if (indice < 0) return;

    const fila = obterFila();
    const item = fila[indice];

    if (!item) return;

    const decisaoAnterior = item.decisao;

    item.decisao = decisao;
    item.status = 'concluido';
    item.decisoes = Array.isArray(item.decisoes)
      ? item.decisoes
      : [];

    item.decisoes.push({
      decisao,
      criadoEm: new Date().toISOString()
    });

    try {
      if (bancoConectado()) {
        await substituirColecao(nomeColecao(), fila);
      }

      const grupo = botao.closest('.acoes');

      if (grupo) {
        concluirAcao(grupo, decisao);
      }

      atualizarSelo();

      sucesso('Decisão de moderação registrada.');

    } catch (erroOriginal) {
      item.decisao = decisaoAnterior;

      erro(
        'Não foi possível salvar a decisão: ' +
        erroOriginal.message
      );
    }
  },

  'filtrar-moderacao': function (botao) {
    const tipo = botao.dataset.tipo;

    for (const filtro of pegarTodos('.filtro')) {
      filtro.classList.toggle(
        'ativo',
        filtro === botao
      );
    }

    for (const cartao of pegarTodos('.cartao-moderacao')) {
      const deveAparecer =
        tipo === 'todos' ||
        cartao.dataset.tipo === tipo;

      exibir(cartao, deveAparecer);
    }
  }
};