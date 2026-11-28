// src/main.js
// Inicialização do CEPI Conecta.

import { iniciarApp } from './App.js';

import { inicializarBanco, restaurarConexaoBanco } from './services/banco.js';

import { acoesBasicas } from './componentes/basicos.js';

import {
  montarPainel,
  montarInicio
} from './features/painel.js';

import {
  montarMensagens,
  acoesMensagens
} from './features/mensagens.js';

import {
  montarSolicitacoes,
  montarSecretaria,
  acoesSolicitacoes
} from './features/solicitacoes.js';

import {
  montarComunicados,
  montarNoticias
} from './features/comunicados.js';

import { montarOcorrencias } from './features/ocorrencias.js';

import {
  montarModeracao,
  acoesModeracao
} from './features/moderacao.js';

import {
  montarPerfil,
  acoesPerfil
} from './features/perfil.js';
import { montarNotas } from './features/notas.js';

import {
  montarFeed,
  montarMural,
  acoesFeed
} from './features/feed.js';

import {
  montarTurmas,
  acoesComunidades
} from './features/comunidades.js';

import {
  montarTopo,
  acoesTopo
} from './features/topo.js';

import {
  montarFotos,
  acoesFotos
} from './features/fotos.js';

import {
  montarAgenda,
  montarHorarios,
  montarCalendario,
  montarLateral,
  acoesAgenda
} from './features/agenda.js';

import { acoesBusca } from './features/busca.js';

import {
  montarFeedEscola,
  montarMinhasTurmas,
  montarRelatorios,
  montarPerfilProfessor,
  acoesProfessor
} from './features/professor.js';

// --------------------------------------------------
// TELAS POR PERFIL
// --------------------------------------------------

const montadores = {
  aluno: [
    montarTopo,
    montarFeed,
    montarTurmas,
    montarMural,
    montarMensagens,
    montarFotos,
    montarNoticias,
    montarAgenda,
    montarNotas,
    montarHorarios,
    montarCalendario,
    montarOcorrencias,
    montarSecretaria,
    montarPerfil
  ],

  responsavel: [
    montarTopo,
    montarInicio,
    montarComunicados,
    montarMensagens,
    montarNotas,
    montarPerfil,
    montarLateral
  ],

  administracao: [
    montarTopo,
    montarPainel,
    montarMensagens,
    montarSolicitacoes,
    montarModeracao,
    montarOcorrencias,
    montarPerfil,
    montarLateral
  ],

  professor: [
    montarTopo,
    montarFeedEscola,
    montarMinhasTurmas,
    montarMensagens,
    montarModeracao,
    montarRelatorios,
    montarPerfilProfessor,
    montarLateral
  ]
};

// --------------------------------------------------
// AÇÕES
// --------------------------------------------------

const acoes = {};

Object.assign(
  acoes,
  acoesBasicas,
  acoesMensagens,
  acoesSolicitacoes,
  acoesModeracao,
  acoesFeed,
  acoesPerfil,
  acoesComunidades,
  acoesTopo,
  acoesFotos,
  acoesAgenda,
  acoesBusca,
  acoesProfessor
);

// --------------------------------------------------
// INÍCIO
// --------------------------------------------------

async function iniciarAplicacao() {
  try {
    await inicializarBanco();
    // Restaura silenciosamente uma conexão anterior, quando disponível.
    // Sem conexão externa, o serviço utiliza o armazenamento local do navegador.
    await restaurarConexaoBanco();
    iniciarApp(montadores, acoes);
  } catch (erroOriginal) {
    console.error('Falha ao iniciar a aplicação:', erroOriginal);
    iniciarApp(montadores, acoes);
  }
}

iniciarAplicacao();