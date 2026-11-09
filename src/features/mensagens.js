// Chat: a mesma tela de mensagens serve para aluno, responsável e administração
import { CHATS } from '../data/atendimento.js';
import { CHAT_PROFESSOR } from '../data/professor.js';
import { pegar, pegarTodos } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';

const ATRASO_RESPOSTA = 1000; // a resposta automática

let conversas = [];            // conversas do perfil logado (uma cópia, para podermos alterar)
let conversaAtiva = 0;         // posição da conversa que está aberta
let respostaAutomatica = '';   // texto da resposta automática (vazio = não responde)

// Mostra o título e as mensagens da conversa aberta
function mostrarMensagens() {
  const conversa = conversas[conversaAtiva];

  // Se a conversa não tem título próprio, usa o nome
  let titulo = conversa.titulo;
  if (!titulo) {
    titulo = conversa.nome;
  }
  pegar('conversa-titulo').textContent = titulo;

  const caixa = pegar('mensagens-chat');
  listar(caixa, 'tpl-mensagem', conversa.mensagens);
  caixa.scrollTop = caixa.scrollHeight;
}

// Guarda uma mensagem nova na conversa e atualiza a tela se ela estiver aberta
function adicionarMensagem(conversa, tipo, texto) {
  conversa.mensagens.push({ tipo: tipo, texto: texto });
  if (conversas[conversaAtiva] === conversa) {
    mostrarMensagens();
  }
}

export function montarMensagens(perfil) {
  // O professor tem as conversas dele em data/professor.js
  let chat = CHATS[perfil];
  if (perfil === 'professor') {
    chat = CHAT_PROFESSOR;
  }

  // JSON.parse(JSON.stringify(...)) faz uma cópia, assim não mexemos nos dados originais
  conversas = JSON.parse(JSON.stringify(chat.conversas));
  conversaAtiva = 0;
  respostaAutomatica = chat.resposta;

  // O responsável tem uma só conversa, então a lista de conversas não existe no HTML dele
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
      let ativo = '';
      if (i === 0) {
        ativo = 'ativo'; // a primeira conversa começa selecionada
      }
      itens.push({
        indice: i,
        ativo: ativo,
        iniciais: conversa.iniciais,
        nome: conversa.nome,
        previa: conversa.previa,
        naoLidas: conversa.naoLidas
      });
    }
    listar('lista-conversas', 'tpl-conversa', itens);
  }

  mostrarMensagens();
}

export const acoesMensagens = {
  'abrir-conversa': function (botao) {
    conversaAtiva = Number(botao.dataset.indice);

    const botoes = pegarTodos('.botao-conversa');
    for (const outroBotao of botoes) {
      if (outroBotao === botao) {
        outroBotao.classList.add('ativo');
      } else {
        outroBotao.classList.remove('ativo');
      }
    }

    // Ao abrir, a conversa deixa de ter mensagens não lidas
    conversas[conversaAtiva].naoLidas = 0;
    const contador = botao.querySelector('.nao-lidas');
    if (contador) {
      contador.remove();
    }

    mostrarMensagens();
  },

  'enviar-mensagem': function (formulario) {
    const campo = formulario.querySelector('input');
    const texto = campo.value.trim();
    if (texto === '') {
      return;
    }

    const conversa = conversas[conversaAtiva];
    adicionarMensagem(conversa, 'enviada', texto);
    campo.value = '';

    // Resposta automática de mentirinha (só nos perfis que têm uma)
    if (respostaAutomatica) {
      setTimeout(function () {
        adicionarMensagem(conversa, 'recebida', respostaAutomatica);
      }, ATRASO_RESPOSTA);
    }
  }
};
