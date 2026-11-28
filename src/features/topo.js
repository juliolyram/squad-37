// src/features/topo.js
// Barra do topo: painel de notificações (sino) e menu do perfil (avatar).

import { PERFIS } from '../data/perfis.js';
import { irPara } from '../App.js';
import { pegar } from '../utils/dom.js';
import { formatarTempoRelativo } from '../componentes/post.js';
import {
  notificacoesDoPerfil, contarNaoLidas, marcarComoLida, marcarTodasComoLidas
} from '../services/notificacoes.js';
import { erro } from '../utils/feedback.js';

let perfilAtual = null;

const SUSPENSOS = [
  { botao: 'botao-notificacoes', painel: 'painel-notificacoes' },
  { botao: 'botao-perfil', painel: 'menu-perfil' }
];

// ---------- Abrir e fechar os painéis ----------

function elementosDe(par) {
  return { botao: pegar(par.botao), painel: pegar(par.painel) };
}

function estaAberto(par) {
  const { painel } = elementosDe(par);
  return Boolean(painel) && !painel.hidden;
}

function fechar(par, devolverFoco = false) {
  const { botao, painel } = elementosDe(par);
  if (!painel || painel.hidden) return;
  painel.hidden = true;
  botao.setAttribute('aria-expanded', 'false');
  if (devolverFoco) botao.focus();
}

function fecharTodos(devolverFoco = false) {
  SUSPENSOS.forEach(par => fechar(par, devolverFoco));
}

function abrir(par) {
  SUSPENSOS.filter(outro => outro !== par).forEach(outro => fechar(outro));
  const { botao, painel } = elementosDe(par);
  painel.hidden = false;
  botao.setAttribute('aria-expanded', 'true');

  // O foco vai para o primeiro item, para quem usa teclado ou leitor de tela.
  const primeiro = painel.querySelector('[role="menuitem"], .item-notificacao, button:not([disabled])');
  (primeiro || painel).focus?.();
}

function alternar(par) {
  if (estaAberto(par)) fechar(par, true);
  else abrir(par);
}

// ---------- Notificações ----------

function atualizarSelo() {
  const selo = pegar('selo-notificacoes');
  const botao = pegar('botao-notificacoes');
  const marcarTodas = pegar('botao-marcar-lidas');
  if (!selo || !botao) return;

  const naoLidas = contarNaoLidas(perfilAtual);
  selo.textContent = naoLidas > 9 ? '9+' : String(naoLidas);
  selo.hidden = naoLidas === 0;
  botao.setAttribute('aria-label',
    naoLidas === 0 ? 'Notificações' : 'Notificações, ' + naoLidas + (naoLidas === 1 ? ' não lida' : ' não lidas'));
  if (marcarTodas) marcarTodas.disabled = naoLidas === 0;
}

function desenharNotificacoes() {
  const lista = pegar('lista-notificacoes');
  if (!lista) return;
  lista.replaceChildren();

  const itens = notificacoesDoPerfil(perfilAtual);
  if (itens.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'notificacoes-vazio';
    vazio.textContent = 'Você não tem notificações.';
    lista.appendChild(vazio);
  }

  for (const item of itens) {
    const li = document.createElement('li');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'item-notificacao' + (item.lida ? '' : ' nao-lida');
    botao.dataset.acao = 'abrir-notificacao';
    botao.dataset.id = item.id;

    const ponto = document.createElement('span');
    ponto.className = 'ponto-notificacao';
    ponto.setAttribute('aria-hidden', 'true');

    const texto = document.createElement('span');
    texto.className = 'texto-notificacao';
    if (!item.lida) {
      const estado = document.createElement('span');
      estado.className = 'so-leitor';
      estado.textContent = 'Não lida. ';
      texto.appendChild(estado);
    }
    const titulo = document.createElement('b');
    titulo.textContent = item.texto;
    const detalhe = document.createElement('small');
    const quando = formatarTempoRelativo(item.criadoEm) || '';
    detalhe.textContent = [item.detalhe, quando].filter(Boolean).join(' · ');
    texto.append(titulo, detalhe);

    botao.append(ponto, texto);
    li.appendChild(botao);
    lista.appendChild(li);
  }
  atualizarSelo();
}

// Depois de abrir a tela da notificação, destaca a publicação indicada.
function destacarPost(postId, aba) {
  const secao = pegar('aba-' + aba);
  const post = secao?.querySelector('.post[data-post-id="' + CSS.escape(String(postId)) + '"]');
  if (!post) return;
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  post.scrollIntoView({ block: 'center', behavior: semMovimento ? 'auto' : 'smooth' });
  post.focus({ preventScroll: true });
  post.classList.add('post-destaque');
  window.setTimeout(() => post.classList.remove('post-destaque'), 2500);
}

// ---------- Montagem ----------

export function montarTopo(perfil) {
  perfilAtual = perfil;
  const dados = PERFIS[perfil];
  pegar('topo-iniciais').textContent = dados.usuario.iniciais;
  pegar('botao-perfil').setAttribute('aria-label', 'Menu do perfil de ' + dados.usuario.nome);
  pegar('menu-perfil-nome').textContent = dados.usuario.nome;
  pegar('menu-perfil-subtitulo').textContent = dados.usuario.subtitulo;
  pegar('menu-perfil-modulo').textContent = dados.modulo;
  desenharNotificacoes();
}

export const acoesTopo = {
  'alternar-notificacoes': function () {
    desenharNotificacoes();
    alternar(SUSPENSOS[0]);
  },

  'alternar-menu-perfil': function () {
    alternar(SUSPENSOS[1]);
  },

  'abrir-notificacao': async function (botao) {
    const id = botao.dataset.id;
    const item = notificacoesDoPerfil(perfilAtual).find(notificacao => notificacao.id === id);
    if (!item) return;
    try {
      await marcarComoLida(id);
    } catch (erroOriginal) {
      erro('Não foi possível atualizar a notificação: ' + erroOriginal.message);
    }
    fecharTodos();
    desenharNotificacoes();
    irPara(item.aba);
    if (item.alvoPostId) destacarPost(item.alvoPostId, item.aba);
  },

  'marcar-todas-lidas': async function () {
    try {
      await marcarTodasComoLidas(perfilAtual);
    } catch (erroOriginal) {
      erro('Não foi possível marcar como lidas: ' + erroOriginal.message);
    }
    desenharNotificacoes();
    pegar('botao-notificacoes')?.focus();
  }
};

// ---------- Cliques fora, teclado e foco (acessibilidade) ----------

document.addEventListener('click', evento => {
  const dentro = evento.target.closest('.topo-menu');
  if (!dentro) {
    fecharTodos();
    return;
  }
  // Escolher um item do menu do perfil (ir para uma tela ou sair) fecha o menu.
  if (evento.target.closest('#menu-perfil [data-acao]')) fecharTodos();
});

document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && SUSPENSOS.some(estaAberto)) {
    evento.preventDefault();
    fecharTodos(true);
    return;
  }

  // Setas, Home e End percorrem os itens do menu do perfil.
  const menu = evento.target.closest('#menu-perfil');
  if (!menu || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(evento.key)) return;
  const itens = Array.from(menu.querySelectorAll('[role="menuitem"]'));
  const atual = itens.indexOf(document.activeElement);
  let proximo = atual;
  if (evento.key === 'ArrowDown') proximo = (atual + 1) % itens.length;
  if (evento.key === 'ArrowUp') proximo = (atual - 1 + itens.length) % itens.length;
  if (evento.key === 'Home') proximo = 0;
  if (evento.key === 'End') proximo = itens.length - 1;
  evento.preventDefault();
  itens[proximo]?.focus();
});

// Se o foco sair do painel com a tecla Tab, o painel fecha.
document.addEventListener('focusin', evento => {
  if (evento.target.closest('.topo-menu')) return;
  fecharTodos();
});
