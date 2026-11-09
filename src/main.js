// main.js inicia a aplicação.
// Aqui definimos, para cada perfil, quais telas serão preenchidas com dados
// e juntamos as ações (cliques, envios...) de todas as features.
import { iniciarApp } from './App.js';
import { acoesBasicas } from './componentes/basicos.js';

import { montarPainel, montarInicio } from './features/painel.js';
import { montarMensagens, acoesMensagens } from './features/mensagens.js';
import { montarSolicitacoes, montarSecretaria, acoesSolicitacoes } from './features/solicitacoes.js';
import { montarComunicados, montarNoticias } from './features/comunicados.js';
import { montarOcorrencias } from './features/ocorrencias.js';
import { montarModeracao, acoesModeracao } from './features/moderacao.js';
import { montarPerfil } from './features/perfil.js';
import { montarNotas } from './features/notas.js';
import { montarFeed, montarTurmas, montarMural, acoesFeed } from './features/feed.js';
import { montarFotos, acoesFotos } from './features/fotos.js';
import { montarAgenda, montarHorarios, montarCalendario, montarLateral, acoesAgenda } from './features/agenda.js';
import { acoesBusca } from './features/busca.js';
import { montarFeedEscola, montarMinhasTurmas, montarRelatorios, montarPerfilProfessor, acoesProfessor } from './features/professor.js';
import './features/anuncios.js';

// Cada função abaixo recebe o nome do perfil logado e preenche uma tela
const montadores = {
  aluno: [
    montarFeed, montarTurmas, montarMural, montarMensagens, montarFotos, montarNoticias,
    montarAgenda, montarNotas, montarHorarios, montarCalendario, montarOcorrencias,
    montarSecretaria, montarPerfil
  ],
  responsavel: [
    montarInicio, montarComunicados, montarMensagens, montarNotas, montarPerfil, montarLateral
  ],
  administracao: [
    montarPainel, montarMensagens, montarSolicitacoes, montarModeracao,
    montarOcorrencias, montarPerfil, montarLateral
  ],
  professor: [
    montarFeedEscola, montarMinhasTurmas, montarMensagens, montarModeracao,
    montarRelatorios, montarPerfilProfessor, montarLateral
  ]
};

const acoes = {};
Object.assign(
  acoes,
  acoesBasicas, acoesMensagens, acoesSolicitacoes, acoesModeracao,
  acoesFeed, acoesFotos, acoesAgenda, acoesBusca, acoesProfessor
);

iniciarApp(montadores, acoes);
