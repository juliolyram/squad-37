// src/features/moderacao.js
// Fila de moderação e registro das decisões administrativas.

import {
  FILA_MODERACAO as FILA_INICIAL,
  RESUMO_SEMANA_MODERACAO
} from '../data/atendimento.js';

import {
  bancoConectado,
  lerColecao,
  substituirColecao
} from '../services/banco.js';

import {
  pegarTodos,
  exibir
} from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';
import { concluirAcao } from '../componentes/basicos.js';

import {
  sucesso,
  erro
} from '../utils/feedback.js';

function obterFila() {
  return bancoConectado()
    ? lerColecao('filaModeracao')
    : FILA_INICIAL;
}

function contarItens(tipo, fila) {
  if (tipo === 'todos') return fila.length;

  return fila.filter(item => item.tipo === tipo).length;
}

export function montarModeracao() {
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

  const indicadores = RESUMO_SEMANA_MODERACAO.map(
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
        await substituirColecao('filaModeracao', fila);
      }

      const grupo = botao.closest('.acoes');

      if (grupo) {
        concluirAcao(grupo, decisao);
      }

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