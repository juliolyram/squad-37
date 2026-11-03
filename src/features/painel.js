// Telas iniciais: Painel da Administração e Início do Responsável
import { CHATS, PEDIDOS, FILA_MODERACAO, OCORRENCIAS_TURMA, RESUMO_SEMANAL, ACOES_RESPONSAVEL } from '../data/atendimento.js';
import { pegar } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { descreverPedido } from '../utils/formatacao.js';

export function montarPainel() {
  const conversas = CHATS.administracao.conversas;

  let totalNaoLidas = 0;
  for (const conversa of conversas) {
    if (conversa.naoLidas) {
      totalNaoLidas = totalNaoLidas + conversa.naoLidas;
    }
  }

  // Conta as ocorrências que ainda não tiveram "ciência" do responsável
  let semCiencia = 0;
  for (const ocorrencia of OCORRENCIAS_TURMA) {
    if (!ocorrencia.ciente) {
      semCiencia = semCiencia + 1;
    }
  }

  pegar('ind-nao-lidas').textContent = totalNaoLidas;
  pegar('ind-em-analise').textContent = PEDIDOS.emAnalise.length;
  pegar('ind-moderacao').textContent = FILA_MODERACAO.length;
  pegar('ind-sem-ciencia').textContent = semCiencia;

  // Lista com as 2 primeiras conversas (o primeiro botão "Abrir" é verde)
  const mensagens = [];
  for (let i = 0; i < conversas.length && i < 2; i++) {
    let destaque = '';
    if (i === 0) {
      destaque = 'principal';
    }
    mensagens.push({ nome: conversas[i].nome, previa: conversas[i].previa, destaque: destaque });
  }
  listar('painel-mensagens', 'tpl-resumo-mensagem', mensagens);

  const pedidos = [];
  for (const pedido of PEDIDOS.emAnalise) {
    pedidos.push({ titulo: pedido.titulo, detalhe: descreverPedido(pedido, false) });
  }
  listar('painel-pedidos', 'tpl-resumo-pedido', pedidos);
}

export function montarInicio() {
  pegar('resumo-titulo').textContent = RESUMO_SEMANAL.titulo;
  pegar('resumo-texto').textContent = RESUMO_SEMANAL.texto;

  // Cada indicador é uma lista [valor, rótulo]; viramos em objeto para o modelo
  const indicadores = [];
  for (const indicador of RESUMO_SEMANAL.indicadores) {
    indicadores.push({ valor: indicador[0], rotulo: indicador[1] });
  }
  listar('resumo-indicadores', 'tpl-indicador', indicadores);

  listar('lista-acoes', 'tpl-acao', ACOES_RESPONSAVEL);
}
