// main.js inicia a aplicação.
// Aqui definimos, para cada perfil, quais telas serão preenchidas
// e juntamos as ações de todas as funcionalidades.

import { iniciarApp } from './App.js';

import {
  conectarBanco
} from './services/banco.js';

import {
  acoesBasicas
} from './componentes/basicos.js';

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

import {
  montarOcorrencias
} from './features/ocorrencias.js';

import {
  montarModeracao,
  acoesModeracao
} from './features/moderacao.js';

import {
  montarPerfil
} from './features/perfil.js';

import {
  montarNotas
} from './features/notas.js';

import {
  montarFeed,
  montarTurmas,
  montarMural,
  acoesFeed
} from './features/feed.js';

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

import {
  acoesBusca
} from './features/busca.js';

// Telas de cada perfil.
const montadores = {
  aluno: [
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
    montarInicio,
    montarComunicados,
    montarMensagens,
    montarNotas,
    montarPerfil,
    montarLateral
  ],

  administracao: [
    montarPainel,
    montarMensagens,
    montarSolicitacoes,
    montarModeracao,
    montarOcorrencias,
    montarPerfil,
    montarLateral
  ]
};

// Reúne as ações de todas as funcionalidades.
const acoes = {};

Object.assign(
  acoes,
  acoesBasicas,
  acoesMensagens,
  acoesSolicitacoes,
  acoesModeracao,
  acoesFeed,
  acoesFotos,
  acoesAgenda,
  acoesBusca
);

// Inicializa os controles de conexão do banco.
const botoesBanco = [
  document.getElementById('conectar-banco'),
  document.getElementById('conectar-banco-app')
].filter(Boolean);

const statusBanco =
  document.getElementById('status-banco');

for (const botaoBanco of botoesBanco) {
  botaoBanco.addEventListener('click', async () => {
    botaoBanco.disabled = true;

    if (statusBanco) {
      statusBanco.textContent =
        'Selecione o arquivo JSON do banco de dados...';
    }

    try {
      const resultado = await conectarBanco();
      console.log('Resultado de conectarBanco():', resultado);
      console.log('Conectando terminou sem erro.');

      if (statusBanco) {
        statusBanco.textContent =
          `Arquivo conectado: ${resultado.arquivo}.`;
      }

      for (const botao of botoesBanco) {
        botao.textContent = 'Arquivo JSON conectado';
        console.log('Botões de conexão atualizados.');
        botao.classList.remove('principal');
        botao.disabled = false;
      }
    } catch (erro) {
      if (statusBanco) {
        statusBanco.textContent =
          erro.name === 'AbortError'
            ? 'Seleção cancelada. Nenhum arquivo foi conectado.'
            : (
                erro.message ||
                'Não foi possível conectar o arquivo JSON.'
              );
      }

      botaoBanco.disabled = false;
    }
  });
}

// Inicia a aplicação.
iniciarApp(montadores, acoes);