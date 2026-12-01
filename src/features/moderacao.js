// src/features/moderacao.js
// Fila de moderação e registro das decisões administrativas.

import {
  FILA_MODERACAO as FILA_INICIAL,
  RESUMO_SEMANA_MODERACAO,
  DECISOES_APROVADAS,
  DECISOES_REMOVIDAS
} from '../data/atendimento.js';

import { PERFIS } from '../data/perfis.js';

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
import { formatarDataHora } from '../utils/formatacao.js';

import {
  sucesso,
  erro
} from '../utils/feedback.js';

// Só a administração modera.
const PERFIL_MODERADOR = 'administracao';

function obterFila() {
  return bancoConectado()
    ? lerColecao('filaModeracao')
    : FILA_INICIAL;
}

function contarItens(tipo, fila) {
  if (tipo === 'todos') return fila.length;

  return fila.filter(item => item.tipo === tipo).length;
}

// ---------- Histórico de decisões (só na tela da administração) ----------

// Todas as decisões já tomadas
function todasAsDecisoes() {
  const registros = [];
  const fila = obterFila();

  for (const item of Array.isArray(fila) ? fila : []) {
    for (const decisao of item.decisoes || []) {
      registros.push({ item, ...decisao });
    }
  }

  return registros;
}

function varianteDaDecisao(decisao) {
  if (DECISOES_APROVADAS.includes(decisao)) return 'sucesso';
  if (DECISOES_REMOVIDAS.includes(decisao)) return 'perigo';
  return 'informacao';
}

// Mostra a lista, das mais recentes para as mais antigas
function mostrarHistorico() {
  const lista = pegar('historico-moderacao');

  if (!lista) return;

  const registros = todasAsDecisoes().sort(
    (a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0)
  );

  const itens = registros.map(registro => ({
    decisao: registro.decisao,
    variante: varianteDaDecisao(registro.decisao),
    citacao: registro.item.citacao,
    origem: registro.item.etiqueta + ' · ' + registro.item.origem,
    quem: 'Decidido por ' + (registro.por || 'responsável não registrado') +
      ' em ' + formatarDataHora(registro.criadoEm)
  }));

  listar(lista, 'tpl-historico', itens);
  exibir(pegar('historico-vazio'), itens.length === 0);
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

  // Itens já decididos aparecem como concluídos (e não com os botões de novo).
  const cartoesNaTela = pegarTodos('#fila-moderacao .cartao-moderacao');

  fila.forEach((item, indice) => {
    const grupo = cartoesNaTela[indice]?.querySelector('.acoes');

    if (item.decisao && grupo) {
      concluirAcao(grupo, item.decisao);
    }
  });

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

  mostrarHistorico();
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
      por: PERFIS[PERFIL_MODERADOR].usuario.nome,
      perfil: PERFIL_MODERADOR,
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

      mostrarHistorico();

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