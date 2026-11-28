// src/features/ocorrencias.js
// Ocorrências da turma e do aluno.

import {
  OCORRENCIAS_TURMA,
  OCORRENCIAS_ALUNO
} from '../data/atendimento.js';

import {
  bancoConectado,
  lerColecao
} from '../services/banco.js';

import { listar } from '../componentes/modelos.js';

export function montarOcorrencias(perfil) {
  if (perfil === 'aluno') {
    const ocorrencias = bancoConectado()
      ? lerColecao('ocorrenciasAluno')
      : OCORRENCIAS_ALUNO;

    listar(
      'lista-ocorrencias-aluno',
      'tpl-ocorrencia-aluno',
      ocorrencias
    );

    return;
  }

  const ocorrencias = bancoConectado()
    ? lerColecao('ocorrenciasTurma')
    : OCORRENCIAS_TURMA;

  const itens = ocorrencias.map(ocorrencia => ({
    tipo: ocorrencia.tipo,
    variante: ocorrencia.variante,
    aluno: ocorrencia.aluno,
    texto: ocorrencia.texto,
    detalhe:
      `${ocorrencia.data || ''} · ${ocorrencia.autor || ''}`,
    ciencia: ocorrencia.ciente
      ? 'Ciente'
      : 'Aguardando ciência',
    varianteCiencia: ocorrencia.ciente
      ? 'sucesso'
      : 'atencao'
  }));

  listar(
    'lista-ocorrencias-turma',
    'tpl-ocorrencia-turma',
    itens
  );
}