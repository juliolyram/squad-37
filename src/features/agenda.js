// src/features/agenda.js
// Agenda, tarefas, horários, calendário e contatos.

import { TAREFAS as TAREFAS_INICIAIS } from '../data/comunidade.js';

import {
  EVENTOS as EVENTOS_INICIAIS,
  CONTATO_SECRETARIA,
  HORARIOS,
  CORES_DISCIPLINA,
  GRADE_HORARIOS,
  CALENDARIO
} from '../data/escola.js';

import {
  bancoConectado,
  lerColecao,
  substituirColecao
} from '../services/banco.js';

import {
  pegar,
  pegarTodos,
  exibir
} from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';
import { gradeMes } from '../utils/formatacao.js';

import {
  sucesso,
  erro
} from '../utils/feedback.js';

function obterTarefas() {
  return bancoConectado()
    ? lerColecao('tarefas')
    : TAREFAS_INICIAIS;
}

function obterEventos() {
  return bancoConectado()
    ? lerColecao('eventos')
    : EVENTOS_INICIAIS;
}

// --------------------------------------------------
// AGENDA
// --------------------------------------------------

export function montarAgenda() {
  const tarefas = obterTarefas();

  const itens = tarefas.map(tarefa => ({
    titulo: tarefa.titulo,
    detalhe:
      (tarefa.disciplina || '') +
      ' · entrega ' +
      (tarefa.entrega || '')
  }));

  listar('lista-agenda', 'tpl-tarefa', itens);

  const linhas = pegarTodos('#lista-agenda .tarefa');

  linhas.forEach((linha, indice) => {
    linha.dataset.indice = indice;

    const tarefa = tarefas[indice];
    const checkbox = linha.querySelector('input[type="checkbox"]');
    const titulo = linha.querySelector('b');
    const situacao = linha.querySelector('.pendente, .entregue');

    if (checkbox) {
      checkbox.checked = Boolean(tarefa.concluida);
    }

    if (titulo) {
      titulo.classList.toggle(
        'riscado',
        Boolean(tarefa.concluida)
      );
    }

    if (situacao && tarefa.concluida) {
      situacao.className = 'entregue';
      situacao.textContent = 'Entregue ✓';
    }
  });

  const pendentes = tarefas.filter(
    tarefa => !tarefa.concluida
  ).length;

  const selo = pegar('selo-pendencias');

  if (selo) {
    selo.textContent = pendentes;
    exibir(selo, pendentes > 0);
  }
}

// --------------------------------------------------
// HORÁRIOS
// --------------------------------------------------

export function montarHorarios() {
  const linhas = GRADE_HORARIOS.map(
    (disciplinas, indice) => {
      const linha = {
        horario: HORARIOS[indice]
      };

      disciplinas.forEach((disciplina, dia) => {
        const cores = CORES_DISCIPLINA[disciplina] || [
          '#F1F5F9',
          '#334155'
        ];

        linha['d' + dia] = disciplina;
        linha['e' + dia] =
          `background:${cores[0]};color:${cores[1]}`;
      });

      return linha;
    }
  );

  listar(
    'grade-horarios',
    'tpl-linha-horario',
    linhas
  );
}

// --------------------------------------------------
// CALENDÁRIO
// --------------------------------------------------

export function montarCalendario() {
  const grade = gradeMes(
    CALENDARIO.ano,
    CALENDARIO.mes
  );

  const caixa = pegar('grade-calendario');

  if (!caixa) return;

  pegar('calendario-titulo').textContent =
    CALENDARIO.titulo;

  caixa.replaceChildren();

  const eventos = obterEventos();

  for (let i = 0; i < grade.vazios; i++) {
    caixa.appendChild(document.createElement('div'));
  }

  for (let dia = 1; dia <= grade.dias; dia++) {
    const possuiEvento = eventos.some(
      evento => Number(evento.dia) === dia
    );

    caixa.appendChild(
      document.createElement('div')
    );

    const elemento = caixa.lastElementChild;

    elemento.className = 'dia-calendario';

    if (possuiEvento) {
      elemento.classList.add('evento');
    }

    const numero = document.createElement('span');
    numero.textContent = dia;

    elemento.appendChild(numero);

    if (possuiEvento) {
      const marcador = document.createElement('i');
      marcador.textContent = '•';
      elemento.appendChild(marcador);
    }
  }

  const eventosDoMes = eventos.map(evento => ({
    icone: String(evento.dia || ''),
    classe: 'com-dia',
    titulo: evento.titulo,
    detalhe:
      `${evento.dia || ''}/${evento.mes || ''} · ${evento.detalhe || ''}`
  }));

  listar(
    'eventos-mes',
    'tpl-mini',
    eventosDoMes
  );
}

// --------------------------------------------------
// LATERAL
// --------------------------------------------------

export function montarLateral() {
  listar(
    'lista-eventos',
    'tpl-evento',
    obterEventos()
  );

  const contatos = CONTATO_SECRETARIA.map(contato => ({
    rotulo: contato[0],
    valor: contato[1]
  }));

  if (document.getElementById('lista-contato')) {
    listar(
      'lista-contato',
      'tpl-linha-info',
      contatos
    );
  }
}

// --------------------------------------------------
// AÇÕES
// --------------------------------------------------

export const acoesAgenda = {
  'alternar-tarefa': async function (checkbox) {
    const linha = checkbox.closest('.tarefa');

    if (!linha) return;

    const indice = Number(linha.dataset.indice);
    const tarefas = obterTarefas();
    const tarefa = tarefas[indice];

    if (!tarefa) return;

    const valorAnterior = Boolean(tarefa.concluida);

    tarefa.concluida = checkbox.checked;

    try {
      if (bancoConectado()) {
        await substituirColecao('tarefas', tarefas);
      }

      const titulo = linha.querySelector('b');
      const situacao = linha.querySelector('.pendente, .entregue');

      if (titulo) {
        titulo.classList.toggle(
          'riscado',
          checkbox.checked
        );
      }

      if (situacao) {
        situacao.className = checkbox.checked
          ? 'entregue'
          : 'pendente';

        situacao.textContent = checkbox.checked
          ? 'Entregue ✓'
          : 'Pendente';
      }

      const pendentes = pegarTodos(
        '#lista-agenda input:not(:checked)'
      ).length;

      const selo = pegar('selo-pendencias');

      if (selo) {
        selo.textContent = pendentes;
        exibir(selo, pendentes > 0);
      }

      if (bancoConectado()) {
        sucesso('Tarefa atualizada.');
      }

    } catch (erroOriginal) {
      tarefa.concluida = valorAnterior;
      checkbox.checked = valorAnterior;

      erro(
        'Não foi possível salvar a tarefa: ' +
        erroOriginal.message
      );
    }
  }
};