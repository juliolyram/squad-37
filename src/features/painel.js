// src/features/painel.js
// Painel da administração e início do responsável.

import {
  CHATS,
  PEDIDOS,
  FILA_MODERACAO,
  OCORRENCIAS_TURMA,
  RESUMO_SEMANAL,
  ACOES_RESPONSAVEL
} from '../data/atendimento.js';

import {
  bancoConectado,
  lerColecao
} from '../services/banco.js';

import { pegar } from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

import { descreverPedido } from '../utils/formatacao.js';

function obterMensagens() {
  return bancoConectado()
    ? lerColecao('mensagens')
    : CHATS;
}

function obterSolicitacoes() {
  return bancoConectado()
    ? lerColecao('solicitacoes')
    : PEDIDOS;
}

function obterModeracao() {
  return bancoConectado()
    ? lerColecao('filaModeracao')
    : FILA_MODERACAO;
}

function obterOcorrencias() {
  return bancoConectado()
    ? lerColecao('ocorrenciasTurma')
    : OCORRENCIAS_TURMA;
}

export function montarPainel() {
  const mensagens = obterMensagens();
  const pedidos = obterSolicitacoes();
  const moderacao = obterModeracao();
  const ocorrencias = obterOcorrencias();

  const conversas =
    mensagens.administracao?.conversas || [];

  const emAnalise = pedidos.emAnalise || [];

  const naoLidas = conversas.reduce(
    (total, conversa) =>
      total + Number(conversa.naoLidas || 0),
    0
  );

  const semCiencia = ocorrencias.filter(
    ocorrencia => !ocorrencia.ciente
  ).length;

  pegar('ind-nao-lidas').textContent = naoLidas;
  pegar('ind-em-analise').textContent = emAnalise.length;
  pegar('ind-moderacao').textContent = moderacao.length;
  pegar('ind-sem-ciencia').textContent = semCiencia;

  const resumosMensagens = conversas.slice(0, 2).map(
    (conversa, indice) => ({
      nome: conversa.nome,
      previa: conversa.previa || '',
      destaque: indice === 0 ? 'principal' : ''
    })
  );

  listar(
    'painel-mensagens',
    'tpl-resumo-mensagem',
    resumosMensagens
  );

  const resumosPedidos = emAnalise.map(pedido => ({
    titulo: pedido.titulo,
    detalhe: descreverPedido(pedido, false)
  }));

  listar(
    'painel-pedidos',
    'tpl-resumo-pedido',
    resumosPedidos
  );
}

export function montarInicio() {
  pegar('resumo-titulo').textContent =
    RESUMO_SEMANAL.titulo;

  pegar('resumo-texto').textContent =
    RESUMO_SEMANAL.texto;

  const indicadores = RESUMO_SEMANAL.indicadores.map(
    indicador => ({
      valor: indicador[0],
      rotulo: indicador[1]
    })
  );

  listar(
    'resumo-indicadores',
    'tpl-indicador',
    indicadores
  );

  listar(
    'lista-acoes',
    'tpl-acao',
    ACOES_RESPONSAVEL
  );
}