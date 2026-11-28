// src/features/notas.js
// Boletim por bimestre e boletim trimestral.

import {
  NOTAS_BIMESTRAIS,
  BOLETIM_TRIMESTRAL,
  VARIANTE_SITUACAO
} from '../data/escola.js';

import {
  pegar
} from '../utils/dom.js';

import {
  listar
} from '../componentes/modelos.js';

import {
  media,
  formatarNota
} from '../utils/formatacao.js';

function montarNotasAluno() {
  const linhas = [];
  const medias = [];

  let emRecuperacao = 0;

  for (const disciplina of NOTAS_BIMESTRAIS) {
    const mediaDaDisciplina = media(disciplina.notas);

    medias.push(mediaDaDisciplina);

    if (disciplina.situacao === 'Recuperação') {
      emRecuperacao++;
    }

    linhas.push({
      disciplina: disciplina.disciplina,
      n0: formatarNota(disciplina.notas[0]),
      n1: formatarNota(disciplina.notas[1]),
      n2: formatarNota(disciplina.notas[2]),
      n3: formatarNota(disciplina.notas[3]),
      media: formatarNota(mediaDaDisciplina),
      situacao: disciplina.situacao,
      variante: VARIANTE_SITUACAO[disciplina.situacao]
    });
  }

  pegar('nota-media-geral').textContent =
    medias.length ? formatarNota(media(medias)) : '—';

  pegar('nota-disciplinas').textContent =
    NOTAS_BIMESTRAIS.length;

  pegar('nota-recuperacao').textContent =
    emRecuperacao;

  listar(
    'notas-aluno',
    'tpl-linha-nota',
    linhas
  );
}

function montarNotasResponsavel() {
  const linhas = [];

  for (const disciplina of BOLETIM_TRIMESTRAL) {
    linhas.push({
      disciplina: disciplina.disciplina,
      m1: formatarNota(disciplina.medias[0]),
      m2: formatarNota(disciplina.medias[1]),
      frequencia: disciplina.frequencia,
      situacao: disciplina.situacao,
      variante: VARIANTE_SITUACAO[disciplina.situacao]
    });
  }

  listar(
    'notas-responsavel',
    'tpl-linha-boletim',
    linhas
  );
}

export function montarNotas(perfil) {
  if (perfil === 'aluno') {
    montarNotasAluno();
  } else if (perfil === 'responsavel') {
    montarNotasResponsavel();
  }
}