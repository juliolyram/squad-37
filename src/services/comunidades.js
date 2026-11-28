// src/services/comunidades.js
// Participação do aluno nas comunidades (turmas e grupos abertos).

import { TURMAS, MEMBROS_INICIAIS, TURMA_DO_ALUNO } from '../data/comunidade.js';
import { lerColecao, substituirColecao } from './banco.js';

export function buscarComunidade(sigla) {
  return TURMAS.find(turma => turma.sigla === sigla) || null;
}

export function minhasComunidades() {
  const salvas = lerColecao('membrosComunidades');
  return Array.isArray(salvas) ? salvas : [...MEMBROS_INICIAIS];
}

export function ehMembro(sigla) {
  return minhasComunidades().includes(sigla);
}

// Turma do próprio aluno: restrita, mas ele sempre faz parte dela.
export function ehTurmaDoAluno(sigla) {
  return sigla === TURMA_DO_ALUNO;
}

export function ehRestrita(comunidade) {
  return comunidade.tipo === 'turma';
}

// Número de membros mostrado na tela, contando a entrada ou a saída do aluno.
export function quantidadeDeMembros(comunidade) {
  const eraMembro = MEMBROS_INICIAIS.includes(comunidade.sigla);
  const ehAgora = ehMembro(comunidade.sigla);
  if (ehAgora && !eraMembro) return comunidade.membros + 1;
  if (!ehAgora && eraMembro) return comunidade.membros - 1;
  return comunidade.membros;
}

export async function entrarNaComunidade(sigla) {
  const comunidade = buscarComunidade(sigla);
  if (!comunidade || ehRestrita(comunidade)) {
    throw new Error('Esta comunidade é restrita e não aceita entrada livre.');
  }
  const membros = minhasComunidades();
  if (!membros.includes(sigla)) {
    membros.push(sigla);
    await substituirColecao('membrosComunidades', membros);
  }
  return comunidade;
}

export async function sairDaComunidade(sigla) {
  const comunidade = buscarComunidade(sigla);
  if (!comunidade || ehRestrita(comunidade)) {
    throw new Error('Você não pode sair de uma comunidade de turma.');
  }
  const membros = minhasComunidades().filter(item => item !== sigla);
  await substituirColecao('membrosComunidades', membros);
  return comunidade;
}
