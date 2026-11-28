// Professor: feed da escola, turmas, relatório semanal e perfil
import { POSTS_ESCOLA, TURMAS_PROFESSOR, RELATORIO_SEMANAL, FORMULARIO_PROFESSOR, PARTICIPACAO_COMUNIDADES } from '../data/professor.js';
import { irPara } from '../App.js';
import { pegar } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';

// Tela "Feed da Escola": publicações recentes
export function montarFeedEscola() {
  listar('posts-escola', 'tpl-publicacao', POSTS_ESCOLA);
}

// Tela "Minhas Turmas": um cartão para cada turma
export function montarMinhasTurmas() {
  const cartoes = [];
  for (let i = 0; i < TURMAS_PROFESSOR.length; i++) {
    const turma = TURMAS_PROFESSOR[i];
    cartoes.push({
      indice: i,
      icone: turma.icone,
      nome: turma.nome,
      detalhe: turma.serie + ' · ' + turma.quantidade + ' alunos · Disciplina: ' + turma.disciplina
    });
  }
  listar('lista-minhas-turmas', 'tpl-turma-professor', cartoes);
}

// Tela "Relatórios": números da semana e barras por disciplina
export function montarRelatorios() {
  const indicadores = [];
  for (const indicador of RELATORIO_SEMANAL.indicadores) {
    indicadores.push({ valor: indicador[0], rotulo: indicador[1] });
  }
  listar('relatorio-indicadores', 'tpl-indicador', indicadores);

  const barras = [];
  for (const disciplina of RELATORIO_SEMANAL.disciplinas) {
    barras.push({
      rotulo: disciplina.rotulo,
      valorTexto: disciplina.valor + '%',
      largura: 'width:' + disciplina.valor + '%',
      cor: disciplina.cor
    });
  }
  listar('grafico-disciplinas', 'tpl-barra-grafico', barras);

  montarParticipacaoComunidades();
  montarDuvidas();
}

// Gráfico "Participação nas comunidades": publicações da semana em cada comunidade
function montarParticipacaoComunidades() {
  let total = 0;
  for (const comunidade of PARTICIPACAO_COMUNIDADES) {
    total = total + comunidade.publicacoes;
  }

  const barras = [];
  for (const comunidade of PARTICIPACAO_COMUNIDADES) {
    const percentual = Math.round(comunidade.publicacoes / total * 100);
    barras.push({
      rotulo: comunidade.nome,
      valorTexto: comunidade.publicacoes + ' publicações · ' + percentual + '%',
      largura: 'width:' + percentual + '%',
      cor: comunidade.cor
    });
  }
  listar('grafico-comunidades', 'tpl-barra-grafico', barras);
  pegar('comunidades-total').textContent = total + ' publicações nesta semana';
}

// Card "Dúvidas nas suas turmas": as dúvidas abertas de cada turma (vêm dos dados das turmas)
function montarDuvidas() {
  const duvidas = [];
  const porTurma = [];
  for (let i = 0; i < TURMAS_PROFESSOR.length; i++) {
    const turma = TURMAS_PROFESSOR[i];
    porTurma.push(turma.nome + ': ' + turma.duvidas.length);
    for (const duvida of turma.duvidas) {
      duvidas.push({
        indice: i,
        titulo: turma.nome + ' · ' + duvida.autor,
        detalhe: duvida.texto + ' (' + duvida.detalhe + ')'
      });
    }
  }
  listar('lista-duvidas', 'tpl-duvida-turma', duvidas);

  let resumo = 'Nenhuma dúvida aberta nas suas turmas.';
  if (duvidas.length > 0) {
    let quantidade = duvidas.length + ' dúvidas abertas';
    if (duvidas.length === 1) {
      quantidade = '1 dúvida aberta';
    }
    resumo = quantidade + ' · ' + porTurma.join(' · ');
  }
  pegar('resumo-duvidas').textContent = resumo;
}

// Tela "Meu Perfil": preenche os campos do formulário
export function montarPerfilProfessor() {
  for (const nomeDoCampo in FORMULARIO_PROFESSOR) {
    const campo = document.querySelector('#aba-perfil [name="' + nomeDoCampo + '"]');
    if (campo) {
      campo.value = FORMULARIO_PROFESSOR[nomeDoCampo];
    }
  }
}

export const acoesProfessor = {
  // "Ver Alunos e Dúvidas": preenche a tela da turma e abre ela
  'ver-turma-professor': function (botao) {
    const turma = TURMAS_PROFESSOR[Number(botao.dataset.indice)];
    pegar('turma-icone').textContent = turma.icone;
    pegar('turma-nome').textContent = turma.nome;
    pegar('turma-meta').textContent = turma.quantidade + ' alunos · ' + turma.disciplina;

    const alunos = [];
    for (const aluno of turma.alunos) {
      alunos.push({ icone: '👤', titulo: aluno.nome, detalhe: aluno.detalhe });
    }
    listar('turma-alunos', 'tpl-mini', alunos);
    listar('turma-duvidas', 'tpl-publicacao', turma.duvidas);

    irPara('turma-detalhe');
  }
};
