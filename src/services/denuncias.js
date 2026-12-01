// src/services/denuncias.js
// Denúncias de publicações e comentários (US 6.1).
// Cada denúncia é guardada e cai na fila de moderação (administração).

import { lerColecao, substituirColecao } from './banco.js';
import { criarNotificacao } from './notificacoes.js';

const BOTOES_DECISAO = [
  { rotulo: 'Manter', decisao: 'Mantido', estilo: 'contorno-verde' },
  { rotulo: 'Remover', decisao: 'Removido', estilo: 'contorno-vermelho' }
];

function chaveDoConteudo(tipo, conteudoId) {
  return tipo + ':' + conteudoId;
}

function lerDenuncias() {
  const lista = lerColecao('denuncias');
  return Array.isArray(lista) ? lista : [];
}

// O mesmo usuário não pode denunciar o mesmo conteúdo duas vezes.
export function jaDenunciou(usuarioId, tipo, conteudoId) {
  const chave = chaveDoConteudo(tipo, conteudoId);
  return lerDenuncias().some(item => item.usuarioId === usuarioId && item.chave === chave);
}

function resumirTexto(texto) {
  const limpo = String(texto || '').trim().replace(/\s+/g, ' ');
  return limpo.length > 140 ? limpo.slice(0, 137) + '...' : limpo;
}

function textoDoDetalhe(quantidade) {
  return 'denunciado por ' + quantidade + (quantidade === 1 ? ' aluno' : ' alunos');
}

// Soma a denúncia a um item pendente do mesmo conteúdo ou cria um novo item na fila.
async function colocarNaFila(chave, novoItem) {
  let fila = lerColecao('filaModeracao');
  if (!Array.isArray(fila)) fila = [];

  const existente = fila.find(item => item.chaveDenuncia === chave && !item.decisao);
  if (existente) {
    existente.denunciantes = (existente.denunciantes || 1) + 1;
    existente.detalhe = textoDoDetalhe(existente.denunciantes);
  } else {
    fila.push(novoItem);
  }
  await substituirColecao('filaModeracao', fila);
}

export async function registrarDenuncia({ usuarioId, tipo, conteudoId, texto, local, postId }) {
  if (jaDenunciou(usuarioId, tipo, conteudoId)) {
    throw new Error('Você já denunciou este conteúdo.');
  }

  const chave = chaveDoConteudo(tipo, conteudoId);
  const denuncias = lerDenuncias();
  denuncias.push({
    id: 'denuncia-' + Date.now().toString(36) + '-' + Math.random().toString(16).slice(2, 6),
    usuarioId, tipo, conteudoId, chave, postId: postId || conteudoId,
    criadoEm: new Date().toISOString()
  });
  await substituirColecao('denuncias', denuncias);

  const novoItem = () => ({
    tipo: 'denuncia',
    etiqueta: 'Denúncia de aluno',
    variante: 'informacao',
    origem: (tipo === 'post' ? 'post' : 'comentário') + ' · ' + (local || 'Feed') + ' · agora',
    citacao: resumirTexto(texto) || 'Conteúdo sem texto (imagem ou anexo)',
    detalhe: textoDoDetalhe(1),
    denunciantes: 1,
    chaveDenuncia: chave,
    acoes: BOTOES_DECISAO
  });

  await colocarNaFila(chave, novoItem());

  await criarNotificacao({
    perfil: 'administracao',
    texto: 'Nova denúncia de aluno na moderação',
    detalhe: resumirTexto(texto).slice(0, 80),
    aba: 'moderacao'
  });
}
