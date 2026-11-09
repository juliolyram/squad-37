// cas
// Moderação: fila de itens sinalizados pela IA ou denunciados por alunos
import { FILA_MODERACAO, RESUMO_SEMANA_MODERACAO } from '../data/atendimento.js';
import { FILA_MODERACAO_PROFESSOR, RESUMO_SEMANA_MODERACAO_PROFESSOR } from '../data/professor.js';
import { pegar, pegarTodos, exibir } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { concluirAcao } from '../componentes/basicos.js';

function contarItens(fila, tipo) {
  if (tipo === 'todos') {
    return fila.length;
  }
  let total = 0;
  for (const item of fila) {
    if (item.tipo === tipo) {
      total = total + 1;
    }
  }
  return total;
}

// O número ao lado de "Moderação" no menu (só existe no menu do professor):
// conta os cartões que ainda têm botões de decisão
function atualizarSelo() {
  const selo = pegar('selo-moderacao');
  if (selo === null) {
    return;
  }
  const pendentes = pegarTodos('#fila-moderacao .acoes').length;
  selo.textContent = pendentes;
  exibir(selo, pendentes > 0); // some quando chega a zero
}

export function montarModeracao(perfil) {
  // O professor modera a fila das turmas dele; a administração vê a fila geral
  let fila = FILA_MODERACAO;
  let resumo = RESUMO_SEMANA_MODERACAO;
  if (perfil === 'professor') {
    fila = FILA_MODERACAO_PROFESSOR;
    resumo = RESUMO_SEMANA_MODERACAO_PROFESSOR;
  }

  // Escreve a quantidade em cada botão de filtro, ex.: "Todos (2)"
  const filtros = pegarTodos('.filtro');
  for (const filtro of filtros) {
    filtro.querySelector('.contagem').textContent = contarItens(fila, filtro.dataset.tipo);
  }

  const cartoes = [];
  for (const item of fila) {
    cartoes.push({
      tipo: item.tipo,
      etiqueta: item.etiqueta,
      variante: item.variante,
      origem: item.origem,
      citacao: item.citacao,
      detalhe: item.detalhe,
      certeza: item.certeza,
      certezaTexto: item.certeza + '%',
      largura: 'width:' + item.certeza + '%',
      acoes: item.acoes
    });
  }
  listar('fila-moderacao', 'tpl-moderacao', cartoes);

  const indicadores = [];
  for (const numero of resumo) {
    indicadores.push({ valor: numero[0], rotulo: numero[1] });
  }
  listar('resumo-semana', 'tpl-indicador', indicadores);

  atualizarSelo();
}

export const acoesModeracao = {
  // Botões "Manter", "Remover"...: troca os botões pelo resultado da decisão
  'decidir-moderacao': function (botao) {
    const grupoDeBotoes = botao.closest('.acoes');
    concluirAcao(grupoDeBotoes, botao.dataset.decisao);
    atualizarSelo();
  },

  // Botões de filtro: mostra só os cartões do tipo escolhido
  'filtrar-moderacao': function (botao) {
    const tipo = botao.dataset.tipo;

    const filtros = pegarTodos('.filtro');
    for (const filtro of filtros) {
      if (filtro === botao) {
        filtro.classList.add('ativo');
      } else {
        filtro.classList.remove('ativo');
      }
    }

    const cartoes = pegarTodos('.cartao-moderacao');
    for (const cartao of cartoes) {
      const deveAparecer = tipo === 'todos' || cartao.dataset.tipo === tipo;
      exibir(cartao, deveAparecer);
    }
  }
};
