// src/features/comunidades.js
// Comunidades (US 1.1): buscar por nome, entrar e sair das abertas,
// ver que as turmas são restritas e abrir o mural.

import { TURMAS, SUGESTAO } from '../data/comunidade.js';
import { irPara } from '../App.js';
import { pegar } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import {
  buscarComunidade, ehMembro, ehRestrita, ehTurmaDoAluno,
  quantidadeDeMembros, entrarNaComunidade, sairDaComunidade, minhasComunidades
} from '../services/comunidades.js';
import { renderizarMuralDaTurma, atualizarTelasDePosts } from './feed.js';
import { sucesso, erro, atencao } from '../utils/feedback.js';

function semAcento(texto) {
  return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

// Botões e selos de cada cartão, de acordo com o tipo da comunidade e a participação.
function dadosDoCartao(turma, indice) {
  const membro = ehMembro(turma.sigla);
  const base = {
    indice,
    icone: turma.icone,
    nome: turma.nome,
    membros: quantidadeDeMembros(turma) + ' membros'
  };

  if (ehRestrita(turma)) {
    const dela = ehTurmaDoAluno(turma.sigla);
    return {
      ...base,
      classeCartao: 'comunidade-restrita',
      classeTipo: 'tipo-restrita',
      tipoTexto: dela ? '🔒 Sua turma' : '🔒 Restrita à turma',
      botoes: dela
        ? [{ rotulo: 'Abrir turma', acao: 'abrir-turma', indice, rotuloAcessivel: 'Abrir ' + turma.nome }]
        : [{ rotulo: 'Acesso restrito', desativado: '', classe: 'botao-restrito',
             rotuloAcessivel: turma.nome + ' é restrita aos alunos da turma' }]
    };
  }

  return {
    ...base,
    classeCartao: membro ? 'comunidade-participando' : '',
    classeTipo: membro ? 'tipo-participando' : 'tipo-aberta',
    tipoTexto: membro ? '✓ Você participa' : 'Aberta',
    botoes: membro
      ? [
          { rotulo: 'Abrir', acao: 'abrir-turma', indice, rotuloAcessivel: 'Abrir ' + turma.nome },
          { rotulo: 'Sair', acao: 'sair-comunidade', sigla: turma.sigla, classe: 'contorno-vermelho',
            rotuloAcessivel: 'Sair de ' + turma.nome }
        ]
      : [
          { rotulo: 'Entrar', acao: 'entrar-comunidade', sigla: turma.sigla, classe: 'principal',
            rotuloAcessivel: 'Entrar em ' + turma.nome }
        ]
  };
}

function desenharTurmas() {
  const campo = pegar('busca-comunidades');
  const termo = semAcento(campo?.value.trim());
  const lista = [];
  TURMAS.forEach((turma, indice) => {
    if (termo && !semAcento(turma.nome).includes(termo)) return;
    lista.push(dadosDoCartao(turma, indice));
  });

  const destino = pegar('lista-turmas');
  if (lista.length === 0) {
    destino.innerHTML = '';
    const aviso = document.createElement('div');
    aviso.className = 'painel estado-vazio estado-vazio-largo';
    aviso.setAttribute('role', 'status');
    const titulo = document.createElement('b');
    titulo.textContent = 'Nenhuma comunidade encontrada';
    const texto = document.createElement('p');
    texto.textContent = 'Não há comunidade com "' + campo.value.trim() + '" no nome.';
    const limpar = document.createElement('button');
    limpar.type = 'button';
    limpar.className = 'botao principal pequeno';
    limpar.dataset.acao = 'limpar-busca-comunidade';
    limpar.textContent = 'Limpar busca';
    aviso.append(titulo, texto, limpar);
    destino.appendChild(aviso);
    return;
  }
  listar('lista-turmas', 'tpl-cartao-turma', lista);
}

// Atalhos redondos no topo do feed: só as comunidades de que o aluno participa.
function desenharAtalhos() {
  const minhas = minhasComunidades();
  const atalhos = [];
  TURMAS.forEach((turma, indice) => {
    if (!minhas.includes(turma.sigla)) return;
    atalhos.push({ indice, azul: atalhos.length % 2 === 0 ? 'azul' : '', sigla: turma.sigla, nome: turma.nome });
  });
  listar('lista-atalhos', 'tpl-atalho-turma', atalhos);
}

// "Sugerido para você": a primeira comunidade aberta em que o aluno ainda não está.
function comunidadeSugerida() {
  const preferida = buscarComunidade(SUGESTAO.sigla);
  if (preferida && !ehMembro(preferida.sigla)) return preferida;
  return TURMAS.find(turma => !ehRestrita(turma) && !ehMembro(turma.sigla)) || null;
}

function desenharSugestao() {
  const sugerida = comunidadeSugerida();
  const botao = pegar('botao-sugestao');
  if (!sugerida) {
    listar('widget-sugestao', 'tpl-mini', [{
      icone: '✓', titulo: 'Tudo certo!', detalhe: 'Você já participa de todas as comunidades abertas.'
    }]);
    if (botao) botao.hidden = true;
    return;
  }
  listar('widget-sugestao', 'tpl-mini', [{
    titulo: sugerida.nome,
    detalhe: sugerida.sigla === SUGESTAO.sigla ? SUGESTAO.detalhe : 'comunidade aberta'
  }]);
  if (botao) {
    botao.hidden = false;
    botao.disabled = false;
    botao.dataset.sigla = sugerida.sigla;
    botao.setAttribute('aria-label', 'Participar de ' + sugerida.nome);
  }
}

function atualizarTudo() {
  desenharTurmas();
  desenharAtalhos();
  desenharSugestao();
  atualizarTelasDePosts();
}

export function montarTurmas() {
  desenharTurmas();
  desenharAtalhos();
  desenharSugestao();
}

async function entrar(sigla, botao) {
  if (botao) botao.disabled = true;
  try {
    const comunidade = await entrarNaComunidade(sigla);
    atualizarTudo();
    sucesso('Você entrou em ' + comunidade.nome + '. As publicações dela já aparecem no seu feed.');
  } catch (erroOriginal) {
    if (botao) botao.disabled = false;
    erro(erroOriginal.message || 'Não foi possível entrar na comunidade.');
  }
}

export const acoesComunidades = {
  'buscar-comunidade': desenharTurmas,

  'limpar-busca-comunidade': function () {
    const campo = pegar('busca-comunidades');
    if (campo) { campo.value = ''; campo.focus(); }
    desenharTurmas();
  },

  'entrar-comunidade': function (botao) {
    return entrar(botao.dataset.sigla, botao);
  },

  // O "Participar" do widget "Sugerido para você" entra de verdade.
  'participar-sugestao': function (botao) {
    return entrar(botao.dataset.sigla || SUGESTAO.sigla, botao);
  },

  'sair-comunidade': async function (botao) {
    botao.disabled = true;
    try {
      const comunidade = await sairDaComunidade(botao.dataset.sigla);
      atualizarTudo();
      sucesso('Você saiu de ' + comunidade.nome + '.');
    } catch (erroOriginal) {
      botao.disabled = false;
      erro(erroOriginal.message || 'Não foi possível sair da comunidade.');
    }
  },

  'abrir-turma': function (elemento) {
    const turma = TURMAS[Number(elemento.dataset.indice)];
    if (!turma) return;

    if (ehRestrita(turma) && !ehTurmaDoAluno(turma.sigla)) {
      atencao(turma.nome + ' é restrita aos alunos da turma.');
      return;
    }
    if (!ehMembro(turma.sigla)) {
      atencao('Entre em ' + turma.nome + ' para ver o mural dela.');
      return;
    }

    pegar('mural-icone').textContent = turma.icone;
    pegar('mural-nome').textContent = turma.nome;
    pegar('mural-meta').textContent = quantidadeDeMembros(turma) + ' membros · mural da turma';
    renderizarMuralDaTurma(turma.sigla);
    irPara('mural');
  }
};
