// cas
// Moderação: fila de itens sinalizados pela IA ou denunciados por alunos
import { FILA_MODERACAO, RESUMO_SEMANA_MODERACAO } from '../data/atendimento.js';
import { pegarTodos, exibir } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { concluirAcao } from '../componentes/basicos.js';

function contarItens(tipo) {
  if (tipo === 'todos') {
    return FILA_MODERACAO.length;
  }
  let total = 0;
  for (const item of FILA_MODERACAO) {
    if (item.tipo === tipo) {
      total = total + 1;
    }
  }
  return total;
}

export function montarModeracao() {
  // Escreve a quantidade em cada botão de filtro, ex.: "Todos (2)"
  const filtros = pegarTodos('.filtro');
  for (const filtro of filtros) {
    filtro.querySelector('.contagem').textContent = contarItens(filtro.dataset.tipo);
  }

  const cartoes = [];
  for (const item of FILA_MODERACAO) {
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
  for (const numero of RESUMO_SEMANA_MODERACAO) {
    indicadores.push({ valor: numero[0], rotulo: numero[1] });
  }
  listar('resumo-semana', 'tpl-indicador', indicadores);
}

export const acoesModeracao = {
  // Botões "Manter", "Remover"...: troca os botões pelo resultado da decisão
  'decidir-moderacao': function (botao) {
    const grupoDeBotoes = botao.closest('.acoes');
    concluirAcao(grupoDeBotoes, botao.dataset.decisao);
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
