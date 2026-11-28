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
import { formatarDataHora } from '../utils/formatacao.js';

import {
  sucesso,
  erro
} from '../utils/feedback.js';

// O professor modera a fila das turmas dele (coleção própria);
// a administração modera a fila geral.
let perfilAtual = 'administracao';

// Sem banco, a fila do professor (e as decisões dela) fica só na memória durante a sessão
let filaProfessorEmMemoria = null;

function nomeColecao() {
  return perfilAtual === 'professor'
    ? 'filaModeracaoProfessor'
    : 'filaModeracao';
}

function obterFila() {
  if (perfilAtual === 'professor') {
    if (!bancoConectado()) {
      if (filaProfessorEmMemoria === null) {
        filaProfessorEmMemoria = JSON.parse(JSON.stringify(FILA_MODERACAO_PROFESSOR));
      }
      return filaProfessorEmMemoria;
    }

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
  atualizarAtalhoRelatorios();

  const selo = pegar('selo-moderacao');

  if (!selo) return;

  const pendentes = pegarTodos('#fila-moderacao .acoes').length;

  selo.textContent = pendentes;
  exibir(selo, pendentes > 0);
}

// Texto do atalho da tela de Relatórios. Exemplo: "2 itens aguardando decisão"
function textoPendentes(quantidade) {
  if (quantidade === 0) return 'Nenhum item aguardando decisão';
  if (quantidade === 1) return '1 item aguardando decisão';
  return quantidade + ' itens aguardando decisão';
}

// Atalho para a moderação na tela de Relatórios do professor
function atualizarAtalhoRelatorios() {
  const atalho = pegar('relatorio-pendentes-moderacao');

  if (atalho) {
    atalho.textContent = textoPendentes(
      pegarTodos('#fila-moderacao .acoes').length
    );
  }
}

function contarItens(tipo, fila) {
  if (tipo === 'todos') return fila.length;

  return fila.filter(item => item.tipo === tipo).length;
}

// ---------- Histórico de decisões (só na tela da administração) ----------

// Todas as decisões já tomadas, da administração e dos professores
function todasAsDecisoes() {
  const filas = bancoConectado()
    ? [lerColecao('filaModeracao'), lerColecao('filaModeracaoProfessor')]
    : [FILA_INICIAL, filaProfessorEmMemoria || []];

  const registros = [];

  for (const fila of filas) {
    for (const item of Array.isArray(fila) ? fila : []) {
      for (const decisao of item.decisoes || []) {
        registros.push({ item, ...decisao });
      }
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
      por: PERFIS[perfilAtual].usuario.nome,
      perfil: perfilAtual,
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