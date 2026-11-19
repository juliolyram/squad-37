// src/features/mensagens.js
// Gerenciamento das conversas e mensagens dos perfis.

import { lerColecao, substituirColecao } from '../services/banco.js';

import {
  pegar,
  pegarTodos
} from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

import { CHAT_PROFESSOR } from '../data/professor.js';

import {
  sucesso,
  erro,
  atencao
} from '../utils/feedback.js';

const ATRASO_RESPOSTA = 1000;

let conversas = [];
let conversaAtiva = 0;
let respostaAutomatica = '';
let perfilAtual = 'aluno';

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

function gerarId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `mensagem-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function dataAtual() {
  return new Date().toISOString();
}

// --------------------------------------------------
// PERSISTÊNCIA
// --------------------------------------------------

async function salvarMensagens() {
  const dados = lerColecao('mensagens');

  dados[perfilAtual] = {
    ...(dados[perfilAtual] || {}),
    resposta: respostaAutomatica,
    conversas: clonar(conversas)
  };

  await substituirColecao('mensagens', dados);
}

// --------------------------------------------------
// EXIBIÇÃO
// --------------------------------------------------

function mostrarMensagens() {
  const conversa = conversas[conversaAtiva];

  if (!conversa) {
    pegar('conversa-titulo').textContent = 'Nenhuma conversa selecionada';
    listar('mensagens-chat', 'tpl-mensagem', []);
    return;
  }

  pegar('conversa-titulo').textContent =
    conversa.titulo || conversa.nome || 'Conversa';

  const caixa = pegar('mensagens-chat');

  listar(
    caixa,
    'tpl-mensagem',
    Array.isArray(conversa.mensagens)
      ? conversa.mensagens
      : []
  );

  caixa.scrollTop = caixa.scrollHeight;
}

function atualizarListaConversas() {
  const itens = [];

  for (let i = 0; i < conversas.length; i++) {
    const conversa = conversas[i];

    const ultimaMensagem = conversa.mensagens?.[
      conversa.mensagens.length - 1
    ];

    itens.push({
      indice: i,
      ativo: i === conversaAtiva ? 'ativo' : '',
      iniciais: conversa.iniciais || 'CE',
      nome: conversa.nome || 'Conversa',
      previa: ultimaMensagem?.texto || conversa.previa || '',
      naoLidas: conversa.naoLidas || 0
    });
  }

  if (pegar('painel-conversas')) {
    listar('lista-conversas', 'tpl-conversa', itens);
  }
}

// --------------------------------------------------
// GRAVAÇÃO DE MENSAGENS
// --------------------------------------------------

async function adicionarMensagem(conversa, tipo, texto) {
  if (!Array.isArray(conversa.mensagens)) {
    conversa.mensagens = [];
  }

  const mensagem = {
    id: gerarId(),
    tipo,
    texto,
    criadoEm: dataAtual()
  };

  conversa.mensagens.push(mensagem);
  conversa.previa = texto;

  await salvarMensagens();

  if (conversas[conversaAtiva] === conversa) {
    mostrarMensagens();
  }

  atualizarListaConversas();

  return mensagem;
}

// O professor só conversa com responsáveis e com a coordenação.
// Também limpa conversas de alunos que já estavam salvas no banco.
function conversaPermitidaAoProfessor(conversa) {
  const titulo = conversa.titulo || '';

  return titulo.includes('Responsável') || titulo.includes('Coordenação');
}

function ajustarChatDoProfessor(chat) {
  const conversasPermitidas = (chat.conversas || []).filter(
    conversaPermitidaAoProfessor
  );

  for (const padrao of CHAT_PROFESSOR.conversas) {
    const jaExiste = conversasPermitidas.some(
      conversa => conversa.nome === padrao.nome
    );

    if (!jaExiste) {
      conversasPermitidas.push(clonar(padrao));
    }
  }

  return {
    ...chat,
    conversas: conversasPermitidas
  };
}

// --------------------------------------------------
// MONTAGEM DA TELA
// --------------------------------------------------

export function montarMensagens(perfil) {
  perfilAtual = perfil;

  const origem = lerColecao('mensagens');
  // O professor ainda não tem conversas salvas no banco: usa as iniciais.
  let chat = origem[perfil];

  if (!chat && perfil === 'professor') {
    chat = CHAT_PROFESSOR;
  }

  chat = chat || {
    conversas: [],
    resposta: ''
  };

  if (perfil === 'professor') {
    chat = ajustarChatDoProfessor(chat);
  }

  conversas = clonar(chat.conversas || []);
  respostaAutomatica = chat.resposta || '';
  conversaAtiva = 0;

  const temLista = pegar('painel-conversas') !== null;

  if (temLista) {
    pegar('estrutura-conversas').classList.remove('unica');
  } else {
    pegar('estrutura-conversas').classList.add('unica');
  }

  atualizarListaConversas();
  mostrarMensagens();
}

// --------------------------------------------------
// AÇÕES
// --------------------------------------------------

export const acoesMensagens = {
  // Abre uma conversa.
  'abrir-conversa': async function (botao) {
    conversaAtiva = Number(botao.dataset.indice);

    const conversa = conversas[conversaAtiva];

    if (!conversa) return;

    for (const outroBotao of pegarTodos('.botao-conversa')) {
      outroBotao.classList.toggle('ativo', outroBotao === botao);
    }

    conversa.naoLidas = 0;

    mostrarMensagens();
    atualizarListaConversas();

    try {
      await salvarMensagens();
    } catch (erroOriginal) {
      erro('Não foi possível atualizar a conversa: ' + erroOriginal.message);
    }
  },

  // Envia uma mensagem.
  'enviar-mensagem': async function (formulario) {
    const campo = formulario.querySelector('input');
    const texto = campo.value.trim();

    if (!texto) {
      campo.focus();
      return;
    }

    const conversa = conversas[conversaAtiva];

    if (!conversa) {
      atencao('Selecione uma conversa antes de enviar uma mensagem.');
      return;
    }

    try {
      await adicionarMensagem(conversa, 'enviada', texto);

      campo.value = '';
      sucesso('Mensagem enviada.');

      // Resposta automática usada apenas nos dados demonstrativos.
      if (respostaAutomatica) {
        window.setTimeout(async () => {
          try {
            await adicionarMensagem(
              conversa,
              'recebida',
              respostaAutomatica
            );
          } catch (erroOriginal) {
            erro('Não foi possível salvar a resposta automática: ' + erroOriginal.message);
          }
        }, ATRASO_RESPOSTA);
      }

    } catch (erroOriginal) {
      erro('Não foi possível enviar a mensagem: ' + erroOriginal.message);
    }
  }
};