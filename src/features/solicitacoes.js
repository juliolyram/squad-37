// src/features/solicitacoes.js
// Solicitações de documentos e pedidos da secretaria.

import {
  PEDIDOS as PEDIDOS_INICIAIS,
  DOCUMENTOS_SECRETARIA as DOCUMENTOS_INICIAIS
} from '../data/atendimento.js';

import {
  bancoConectado,
  lerColecao,
  substituirColecao
} from '../services/banco.js';

import { pegar } from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

import { concluirAcao } from '../componentes/basicos.js';

import { descreverPedido } from '../utils/formatacao.js';

import {
  sucesso,
  erro
} from '../utils/feedback.js';

function obterPedidos() {
  return bancoConectado()
    ? lerColecao('solicitacoes')
    : PEDIDOS_INICIAIS;
}

function obterDocumentos() {
  return bancoConectado()
    ? lerColecao('documentosSecretaria')
    : DOCUMENTOS_INICIAIS;
}

function mostrarPedidos(idLista, idModelo, pedidos) {
  const itens = pedidos.map(pedido => ({
    titulo: pedido.titulo,
    detalhe: descreverPedido(pedido, true)
  }));

  listar(idLista, idModelo, itens);
}

export function montarSolicitacoes() {
  const pedidos = obterPedidos();

  const emAnalise = pedidos.emAnalise || [];
  const prontos = pedidos.prontos || [];

  pegar('qtd-analise').textContent = emAnalise.length;
  pegar('qtd-prontos').textContent = prontos.length;

  mostrarPedidos(
    'lista-analise',
    'tpl-pedido-analise',
    emAnalise
  );

  mostrarPedidos(
    'lista-prontos',
    'tpl-pedido-pronto',
    prontos
  );
}

export function montarSecretaria() {
  const documentos = obterDocumentos();

  const itens = documentos.map(documento => ({
    nome:
      typeof documento === 'string'
        ? documento
        : documento.nome
  }));

  listar(
    'lista-documentos',
    'tpl-documento',
    itens
  );
}

export const acoesSolicitacoes = {
  'marcar-pronto': async function (botao) {
    const linha = botao.closest('.item-aviso');

    if (!linha) return;

    const lista = obterPedidos();

    const cartoes = Array.from(
      linha.parentElement.children
    );

    const indice = cartoes.indexOf(linha);

    const pedido = lista.emAnalise?.[indice];

    if (!pedido) return;

    const analiseAnterior = [...lista.emAnalise];
    const prontosAnterior = [...(lista.prontos || [])];

    lista.emAnalise.splice(indice, 1);

    lista.prontos = lista.prontos || [];
    lista.prontos.push({
      ...pedido,
      status: 'pronto',
      atualizadoEm: new Date().toISOString()
    });

    try {
      if (bancoConectado()) {
        await substituirColecao('solicitacoes', lista);
      }

      const etiqueta = linha.querySelector('.etiqueta');

      if (etiqueta) {
        etiqueta.className = 'etiqueta sucesso';
        etiqueta.textContent = 'Pronto para retirar';
      }

      concluirAcao(botao, 'Família avisada');

      pegar('qtd-analise').textContent =
        lista.emAnalise.length;

      pegar('qtd-prontos').textContent =
        lista.prontos.length;

      sucesso('Solicitação atualizada.');

    } catch (erroOriginal) {
      lista.emAnalise = analiseAnterior;
      lista.prontos = prontosAnterior;

      erro(
        'Não foi possível atualizar a solicitação: ' +
        erroOriginal.message
      );
    }
  }
};