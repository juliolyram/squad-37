// se tiver dúvida nessa parte consulte luiz ou alexandre 
// Comunidade do aluno: feed, publicações, comentários, turmas e mural
import { PERFIS } from '../data/perfis.js';
import { EVENTOS } from '../data/escola.js';
import { TURMAS, POSTS_FEED, POSTS_MURAL, TAREFAS, SUGESTAO, ANIVERSARIANTES } from '../data/comunidade.js';
import { irPara } from '../App.js';
import { pegar, pegarTodos } from '../utils/dom.js';
import { listar, modelo } from '../componentes/modelos.js';
import { dadosPost, listarPosts } from '../componentes/post.js';

const usuario = PERFIS.aluno.usuario; // o aluno logado

export function montarFeed() {
  // Atalhos das turmas (os bolinhas redondas no topo). Os de posição par ficam azuis.
  const atalhos = [];
  for (let i = 0; i < TURMAS.length; i++) {
    let azul = '';
    if (i % 2 === 0) {
      azul = 'azul';
    }
    atalhos.push({ indice: i, azul: azul, sigla: TURMAS[i].sigla, nome: TURMAS[i].nome });
  }
  listar('lista-atalhos', 'tpl-atalho-turma', atalhos);

  listarPosts('posts-feed', POSTS_FEED);

  // Widget "Para entregar": as 2 primeiras tarefas
  const paraEntregar = [];
  for (let i = 0; i < TAREFAS.length && i < 2; i++) {
    paraEntregar.push({ titulo: TAREFAS[i].titulo, detalhe: 'entrega ' + TAREFAS[i].entrega });
  }
  listar('widget-entregar', 'tpl-mini', paraEntregar);

  const eventos = [];
  for (const evento of EVENTOS) {
    eventos.push({ icone: '📅', titulo: evento.titulo, detalhe: evento.dia + ' ' + evento.mes });
  }
  listar('widget-eventos', 'tpl-mini', eventos);

  listar('widget-sugestao', 'tpl-mini', [SUGESTAO]);

  const aniversariantes = [];
  for (const pessoa of ANIVERSARIANTES) {
    aniversariantes.push({ icone: '🎂', titulo: pessoa.titulo, detalhe: pessoa.detalhe });
  }
  listar('widget-aniversariantes', 'tpl-mini', aniversariantes);
}

export function montarTurmas() {
  const cartoes = [];
  for (let i = 0; i < TURMAS.length; i++) {
    cartoes.push({
      indice: i,
      icone: TURMAS[i].icone,
      nome: TURMAS[i].nome,
      membros: TURMAS[i].membros + ' membros'
    });
  }
  listar('lista-turmas', 'tpl-cartao-turma', cartoes);
}

// Mural da turma (o título é preenchido quando o aluno abre uma turma)
export function montarMural() {
  listarPosts('posts-mural', POSTS_MURAL);
}

export const acoesFeed = {
  publicar: function () {
    const campo = pegar('novo-post-texto');
    const texto = campo.value.trim();
    if (texto === '') {
      campo.focus();
      return;
    }

    // Cria o post e coloca no topo da lista de posts novos
    const novoPost = modelo('tpl-post', dadosPost({
      autor: usuario,
      tempo: 'agora mesmo',
      tags: ['Publicação'],
      texto: texto,
      curtidas: 0
    }));
    pegar('posts-novos').prepend(novoPost);
    campo.value = '';

    // Soma 1 em todos os contadores de "publicações" da página
    const contadores = pegarTodos('[data-contador="publicacoes"]');
    for (const contador of contadores) {
      contador.textContent = Number(contador.textContent) + 1;
    }
  },

  curtir: function (botao) {
    const numero = botao.querySelector('span');
    numero.textContent = Number(numero.textContent) + 1;
  },

  comentar: function (botao) {
    const post = botao.closest('.post');
    post.querySelector('.caixa-comentarios').classList.toggle('oculto');
  },

  'enviar-comentario': function (botao) {
    const post = botao.closest('.post');
    const campo = post.querySelector('.entrada-comentario input');
    const texto = campo.value.trim();
    if (texto === '') {
      return;
    }

    const comentario = modelo('tpl-comentario', { autor: usuario.nome, texto: texto });
    post.querySelector('.lista-comentarios').appendChild(comentario);

    const contador = post.querySelector('.contador-comentarios');
    contador.textContent = Number(contador.textContent) + 1;
    campo.value = '';
  },

  // Clique em uma turma: preenche o cabeçalho do mural e abre a tela
  'abrir-turma': function (elemento) {
    const turma = TURMAS[Number(elemento.dataset.indice)];
    pegar('mural-icone').textContent = turma.icone;
    pegar('mural-nome').textContent = turma.nome;
    pegar('mural-meta').textContent = turma.membros + ' membros · mural da turma';
    irPara('mural');
  }
};
