// Comunidade do aluno: feed, publicações,
// comentários, turmas e mural.

import { PERFIS } from '../data/perfis.js';

import { EVENTOS } from '../data/escola.js';

import {
  TURMAS,
  POSTS_FEED,
  POSTS_MURAL,
  TAREFAS,
  SUGESTAO,
  ANIVERSARIANTES
} from '../data/comunidade.js';

import { irPara } from '../App.js';

import {
  pegar,
  pegarTodos
} from '../utils/dom.js';

import {
  listar,
  modelo
} from '../componentes/modelos.js';

import {
  dadosPost,
  listarPosts
} from '../componentes/post.js';

import {
  bancoConectado,
  lerColecao,
  inserir
} from '../services/banco.js';

const usuario = PERFIS.aluno.usuario;

// Monta o feed do aluno.
export function montarFeed() {
  const atalhos = [];

  for (let i = 0; i < TURMAS.length; i++) {
    let azul = '';

    if (i % 2 === 0) {
      azul = 'azul';
    }

    atalhos.push({
      indice: i,
      azul,
      sigla: TURMAS[i].sigla,
      nome: TURMAS[i].nome
    });
  }

  listar(
    'lista-atalhos',
    'tpl-atalho-turma',
    atalhos
  );

  const publicacoes = bancoConectado()
    ? lerColecao('publicacoes')
    : POSTS_FEED;

  listarPosts(
    'posts-feed',
    publicacoes
  );

  // Widget "Para entregar".
  const paraEntregar = [];

  for (
    let i = 0;
    i < TAREFAS.length && i < 2;
    i++
  ) {
    paraEntregar.push({
      titulo: TAREFAS[i].titulo,
      detalhe: 'entrega ' + TAREFAS[i].entrega
    });
  }

  listar(
    'widget-entregar',
    'tpl-mini',
    paraEntregar
  );

  // Widget de eventos.
  const eventos = [];

  for (const evento of EVENTOS) {
    eventos.push({
      icone: '📅',
      titulo: evento.titulo,
      detalhe: evento.dia + ' ' + evento.mes
    });
  }

  listar(
    'widget-eventos',
    'tpl-mini',
    eventos
  );

  listar(
    'widget-sugestao',
    'tpl-mini',
    [SUGESTAO]
  );

  // Widget de aniversariantes.
  const aniversariantes = [];

  for (const pessoa of ANIVERSARIANTES) {
    aniversariantes.push({
      icone: '🎂',
      titulo: pessoa.titulo,
      detalhe: pessoa.detalhe
    });
  }

  listar(
    'widget-aniversariantes',
    'tpl-mini',
    aniversariantes
  );
}

// Monta a lista de turmas.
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

  listar(
    'lista-turmas',
    'tpl-cartao-turma',
    cartoes
  );
}

// Monta o mural da turma.
export function montarMural() {
  listarPosts(
    'posts-mural',
    POSTS_MURAL
  );
}

export const acoesFeed = {
  // Publica um novo conteúdo.
  publicar: async function () {
    const campo = pegar('novo-post-texto');
    const texto = campo.value.trim();

    if (texto === '') {
      campo.focus();
      return;
    }

    // Não permite publicar se o banco não estiver conectado.
    if (!bancoConectado()) {
      alert(
        'Banco JSON desconectado. ' +
        'Conecte o arquivo do banco antes de publicar.'
      );
      return;
    }

    const registro = {
      autor: usuario,
      tempo: 'agora mesmo',
      tags: ['Publicação'],
      texto,
      curtidas: 0
    };

    try {
      // Primeiro salva no arquivo JSON.
      const salvo = await inserir('publicacoes', registro);

      // Só mostra a publicação depois de salvar com sucesso.
      const novoPost = modelo('tpl-post', dadosPost(salvo));
      pegar('posts-novos').prepend(novoPost);

      campo.value = '';

      const contadores = pegarTodos(
        '[data-contador="publicacoes"]'
      );

      for (const contador of contadores) {
        contador.textContent =
          Number(contador.textContent) + 1;
      }

      alert('Publicação salva no arquivo JSON!');
    } catch (erro) {
      console.error('Erro ao salvar publicação:', erro);

      alert(
        'Não foi possível salvar a publicação no JSON. ' +
        'A publicação não foi adicionada à tela. ' +
        'Confira o arquivo conectado e o Console do navegador.'
      );
    }
  },

  // Incrementa visualmente as curtidas.
  curtir: function (botao) {
    const numero = botao.querySelector('span');

    numero.textContent =
      Number(numero.textContent) + 1;
  },

  // Abre ou fecha a caixa de comentários.
  comentar: function (botao) {
    const post = botao.closest('.post');

    post
      .querySelector('.caixa-comentarios')
      .classList.toggle('oculto');
  },

  // Adiciona um comentário à interface.
  'enviar-comentario': function (botao) {
    const post = botao.closest('.post');

    const campo = post.querySelector(
      '.entrada-comentario input'
    );

    const texto = campo.value.trim();

    if (texto === '') {
      return;
    }

    const comentario = modelo(
      'tpl-comentario',
      {
        autor: usuario.nome,
        texto
      }
    );

    post
      .querySelector('.lista-comentarios')
      .appendChild(comentario);

    const contador = post.querySelector(
      '.contador-comentarios'
    );

    contador.textContent =
      Number(contador.textContent) + 1;

    campo.value = '';
  },

  // Abre o mural de uma turma.
  'abrir-turma': function (elemento) {
    const turma =
      TURMAS[Number(elemento.dataset.indice)];

    pegar('mural-icone').textContent =
      turma.icone;

    pegar('mural-nome').textContent =
      turma.nome;

    pegar('mural-meta').textContent =
      turma.membros + ' membros · mural da turma';

    irPara('mural');
  }
};