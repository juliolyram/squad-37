// src/services/notificacoes.js
// Notificações de cada perfil, guardadas no banco.

import { lerColecao, substituirColecao } from './banco.js';

export function notificacoesDoPerfil(perfil) {
  const todas = lerColecao('notificacoes');
  if (!Array.isArray(todas)) return [];
  return todas
    .filter(item => item.perfil === perfil)
    .sort((a, b) => (Date.parse(b.criadoEm) || 0) - (Date.parse(a.criadoEm) || 0));
}

export function contarNaoLidas(perfil) {
  return notificacoesDoPerfil(perfil).filter(item => !item.lida).length;
}

// Cria uma notificação para um perfil (ex.: uma denúncia avisa a moderação).
export async function criarNotificacao({ perfil, texto, detalhe = '', aba, alvoPostId }) {
  const todas = lerColecao('notificacoes');
  const lista = Array.isArray(todas) ? todas : [];
  lista.push({
    id: 'notif-' + Date.now().toString(36) + '-' + Math.random().toString(16).slice(2, 6),
    perfil, texto, detalhe, aba, lida: false,
    criadoEm: new Date().toISOString(),
    ...(alvoPostId ? { alvoPostId } : {})
  });
  await substituirColecao('notificacoes', lista);
}

export async function marcarComoLida(id) {
  const lista = lerColecao('notificacoes');
  const item = lista.find(notificacao => notificacao.id === id);
  if (!item || item.lida) return;
  item.lida = true;
  await substituirColecao('notificacoes', lista);
}

export async function marcarTodasComoLidas(perfil) {
  const lista = lerColecao('notificacoes');
  let mudou = false;
  for (const item of lista) {
    if (item.perfil === perfil && !item.lida) { item.lida = true; mudou = true; }
  }
  if (mudou) await substituirColecao('notificacoes', lista);
}
