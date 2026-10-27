// Chat: a mesma tela de mensagens serve para aluno,
// responsável e administração.

import { CHATS } from '../data/atendimento.js';
import {
  bancoConectado,
  lerColecao,
  substituirColecao
} from '../services/banco.js';

import {
  pegar,
  pegarTodos
} from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

const ATRASO_RESPOSTA = 1000;

let conversas = [];
let conversaAtiva = 0;
let respostaAutomatica = '';
let perfilAtual = 'aluno';

// Cria uma cópia dos dados para evitar alterar os dados de demonstração.
function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

// Grava as conversas do perfil atual no arquivo JSON.
async function salvarMensagens() {
  if (!bancoConectado()) {
    return;
  }

  const dados = lerColecao('mensagens');

  dados[perfilAtual] = {
    ...(dados[perfilAtual] || {}),
    resposta: respostaAutomatica,
    conversas: clonar(conversas)
  };

  await substituirColecao('mensagens', dados);
}

// Exibe as mensagens da conversa selecionada.
function mostrarMensagens() {
  const conversa = conversas[conversaAtiva];

  if (!conversa) {
    return;
  }

  const titulo = conversa.titulo || conversa.nome;

  pegar('conversa-titulo').textContent = titulo;

  const caixa = pegar('mensagens-chat');

  listar(
    caixa,
    'tpl-mensagem',
    conversa.mensagens
  );

  caixa.scrollTop = caixa.scrollHeight;
}

// Adiciona uma mensagem e salva os dados.
async function adicionarMensagem(conversa, tipo, texto) {
  conversa.mensagens.push({
    tipo,
    texto
  });

  if (conversas[conversaAtiva] === conversa) {
    mostrarMensagens();
  }

  await salvarMensagens();
}

// Monta a tela de mensagens do perfil atual.
export function montarMensagens(perfil) {
  perfilAtual = perfil;

  // Se houver banco conectado, utiliza os dados persistidos.
  // Caso contrário, utiliza as conversas originais de demonstração.
  const origem = bancoConectado()
    ? lerColecao('mensagens')
    : CHATS;

  const chat = origem[perfil] || CHATS[perfil];

  conversas = clonar(chat.conversas || []);
  conversaAtiva = 0;
  respostaAutomatica = chat.resposta || '';

  const temLista = pegar('painel-conversas') !== null;

  if (temLista) {
    pegar('estrutura-conversas').classList.remove('unica');
  } else {
    pegar('estrutura-conversas').classList.add('unica');
  }

  if (temLista) {
    const itens = [];

    for (let i = 0; i < conversas.length; i++) {
      const conversa = conversas[i];

      itens.push({
        indice: i,
        ativo: i === 0 ? 'ativo' : '',
        iniciais: conversa.iniciais,
        nome: conversa.nome,
        previa: conversa.previa || '',
        naoLidas: conversa.naoLidas || 0
      });
    }

    listar('lista-conversas', 'tpl-conversa', itens);
  }

  mostrarMensagens();
}

export const acoesMensagens = {
  // Abre uma conversa.
  'abrir-conversa': async function (botao) {
    conversaAtiva = Number(botao.dataset.indice);

    const botoes = pegarTodos('.botao-conversa');

    for (const outroBotao of botoes) {
      if (outroBotao === botao) {
        outroBotao.classList.add('ativo');
      } else {
        outroBotao.classList.remove('ativo');
      }
    }

    const conversa = conversas[conversaAtiva];

    if (!conversa) {
      return;
    }

    conversa.naoLidas = 0;

    const contador = botao.querySelector('.nao-lidas');

    if (contador) {
      contador.remove();
    }

    mostrarMensagens();

    try {
      await salvarMensagens();
    } catch (erro) {
      console.error('Erro ao salvar a conversa:', erro);
    }
  },

  // Envia uma mensagem.
  'enviar-mensagem': async function (formulario) {
    const campo = formulario.querySelector('input');
    const texto = campo.value.trim();

    if (texto === '') {
      return;
    }

    const conversa = conversas[conversaAtiva];

    if (!conversa) {
      return;
    }

    const mensagem = {
      tipo: 'enviada',
      texto
    };

    conversa.mensagens.push(mensagem);

    // Atualiza a conversa visualmente.
    mostrarMensagens();
    campo.value = '';

    try {
      // Salva a mensagem enviada no arquivo JSON.
      await salvarMensagens();

      // Resposta automática de demonstração, quando configurada.
      if (respostaAutomatica) {
        setTimeout(async function () {
          try {
            await adicionarMensagem(
              conversa,
              'recebida',
              respostaAutomatica
            );
          } catch (erro) {
            console.error(
              'Não foi possível salvar a resposta automática:',
              erro
            );
          }
        }, ATRASO_RESPOSTA);
      }
    } catch (erro) {
      console.error('Erro ao salvar a mensagem:', erro);

      alert(
        'A mensagem apareceu na tela, mas não foi possível ' +
        'confirmar sua gravação no arquivo JSON. ' +
        'Verifique se o arquivo continua conectado.'
      );
    }
  }
};