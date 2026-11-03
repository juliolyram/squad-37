// src/features/comunicados.js
// Comunicados e notícias da escola.

import {
  COMUNICADOS as COMUNICADOS_INICIAIS,
  NOTICIAS as NOTICIAS_INICIAIS
} from '../data/comunidade.js';

import {
  bancoConectado,
  lerColecao
} from '../services/banco.js';

import { listar } from '../componentes/modelos.js';

export function montarComunicados() {
  const comunicados = bancoConectado()
    ? lerColecao('comunicados')
    : COMUNICADOS_INICIAIS;

  listar(
    'lista-comunicados',
    'tpl-comunicado',
    comunicados
  );
}

export function montarNoticias() {
  const noticias = bancoConectado()
    ? lerColecao('noticias')
    : NOTICIAS_INICIAIS;

  listar(
    'lista-noticias',
    'tpl-noticia',
    noticias
  );
}