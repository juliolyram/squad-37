// Agenda: tarefas, horários de aula e calendário do aluno (responsável e administração)
import { TAREFAS } from '../data/comunidade.js';
import { EVENTOS, CONTATO_SECRETARIA, HORARIOS, CORES_DISCIPLINA, GRADE_HORARIOS, CALENDARIO } from '../data/escola.js';
import { pegar, pegarTodos, exibir } from '../utils/dom.js';
import { listar, modelo } from '../componentes/modelos.js';
import { gradeMes } from '../utils/formatacao.js';

// Tela "Agenda": lista de tarefas com caixinha de marcar
export function montarAgenda() {
  pegar('selo-pendencias').textContent = TAREFAS.length;

  const tarefas = [];
  for (const tarefa of TAREFAS) {
    tarefas.push({
      titulo: tarefa.titulo,
      detalhe: tarefa.disciplina + ' · entrega ' + tarefa.entrega
    });
  }
  listar('lista-agenda', 'tpl-tarefa', tarefas);
}

// Tela "Horários": tabela com uma linha por horário e uma coluna por dia
export function montarHorarios() {
  const linhas = [];

  for (let i = 0; i < GRADE_HORARIOS.length; i++) {
    const disciplinasDaLinha = GRADE_HORARIOS[i];
    const linha = { horario: HORARIOS[i] };

    // d0..d4 = nome da disciplina de cada dia; e0..e4 = cores da célula
    for (let dia = 0; dia < disciplinasDaLinha.length; dia++) {
      const disciplina = disciplinasDaLinha[dia];
      const cores = CORES_DISCIPLINA[disciplina];
      linha['d' + dia] = disciplina;
      linha['e' + dia] = 'background:' + cores[0] + ';color:' + cores[1];
    }

    linhas.push(linha);
  }

  listar('grade-horarios', 'tpl-linha-horario', linhas);
}

function diaTemEvento(dia, eventos) {
  for (const evento of eventos) {
    if (evento.dia === dia) {
      return true;
    }
  }
  return false;
}

// Tela "Calendário": desenha os dias do mês
export function montarCalendario() {
  const grade = gradeMes(CALENDARIO.ano, CALENDARIO.mes);
  const caixaDoCalendario = pegar('grade-calendario');

  pegar('calendario-titulo').textContent = CALENDARIO.titulo;
  caixaDoCalendario.innerHTML = '';

  // Quadradinhos vazios antes do dia 1
  for (let i = 0; i < grade.vazios; i++) {
    caixaDoCalendario.appendChild(document.createElement('div'));
  }

  for (let dia = 1; dia <= grade.dias; dia++) {
    let classeEvento = '';
    if (diaTemEvento(dia, CALENDARIO.eventos)) {
      classeEvento = 'evento';
    }
    caixaDoCalendario.appendChild(modelo('tpl-dia-calendario', { dia: dia, evento: classeEvento }));
  }

  // Lista "Eventos do mês" (ex.: 01/10)
  const numeroDoMes = String(CALENDARIO.mes + 1).padStart(2, '0');
  const lista = [];
  for (const evento of CALENDARIO.eventos) {
    const diaComZero = String(evento.dia).padStart(2, '0');
    lista.push({
      icone: String(evento.dia),
      classe: 'com-dia',
      titulo: evento.titulo,
      detalhe: diaComZero + '/' + numeroDoMes
    });
  }
  listar('eventos-mes', 'tpl-mini', lista);
}

// Coluna da direita: agenda escolar e (só na administração) contato da secretaria
export function montarLateral() {
  listar('lista-eventos', 'tpl-evento', EVENTOS);

  // O bloco de contato só existe no HTML da administração
  if (pegar('lista-contato') !== null) {
    const contatos = [];
    for (const contato of CONTATO_SECRETARIA) {
      contatos.push({ rotulo: contato[0], valor: contato[1] });
    }
    listar('lista-contato', 'tpl-linha-info', contatos);
  }
}

export const acoesAgenda = {
  'alternar-tarefa': function (caixinha) {
    const linha = caixinha.closest('.tarefa');
    const situacao = linha.querySelector('.pendente, .entregue');
    const titulo = linha.querySelector('b');

    if (caixinha.checked) {
      titulo.classList.add('riscado');
      situacao.className = 'entregue';
      situacao.textContent = 'Entregue ✓';
    } else {
      titulo.classList.remove('riscado');
      situacao.className = 'pendente';
      situacao.textContent = 'Pendente';
    }

    // Atualiza o número no menu: quantas tarefas ainda estão sem marcar
    const naoMarcadas = pegarTodos('#lista-agenda input:not(:checked)');
    const selo = pegar('selo-pendencias');
    selo.textContent = naoMarcadas.length;
    exibir(selo, naoMarcadas.length > 0); // some quando chega a zero
  }
};
