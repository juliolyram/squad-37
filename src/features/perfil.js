// src/features/perfil.js
// Dados do perfil e publicações do aluno.

import { PERFIS } from '../data/perfis.js';

import { FORMULARIOS_PERFIL } from '../data/atendimento.js';

import {
  PERFIL_ALUNO
} from '../data/comunidade.js';

import {
  bancoConectado,
  lerColecao
} from '../services/banco.js';

import { pegar } from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

import { listarPosts } from '../componentes/post.js';

export function montarPerfil(perfil) {
  if (perfil !== 'aluno') {
    const valores = FORMULARIOS_PERFIL[perfil] || {};

    for (const nomeDoCampo in valores) {
      const campo = document.querySelector(
        '#aba-perfil [name="' + nomeDoCampo + '"]'
      );

      if (campo) {
        campo.value = valores[nomeDoCampo];
      }
    }

    return;
  }

  const usuario = PERFIS.aluno.usuario;

  pegar('perfil-iniciais').textContent =
    usuario.iniciais;

  pegar('perfil-nome').textContent =
    usuario.nome;

  pegar('perfil-subtitulo').textContent =
    usuario.subtitulo;

  pegar('perfil-bio').textContent =
    PERFIL_ALUNO.bio;

  listar(
    'perfil-estatisticas',
    'tpl-estatistica',
    usuario.estatisticas
  );

  const publicacoes = bancoConectado()
    ? lerColecao('publicacoes')
    : [];

  const minhasPublicacoes = publicacoes.filter(
    post => post.autor?.nome === usuario.nome
  );

  listarPosts(
    'minhas-publicacoes',
    minhasPublicacoes
  );
}