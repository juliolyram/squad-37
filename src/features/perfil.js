// src/features/perfil.js
// Dados do perfil e publicações do aluno.

import { PERFIS } from '../data/perfis.js';

import { FORMULARIOS_PERFIL } from '../data/atendimento.js';

import { NOTAS_BIMESTRAIS } from '../data/escola.js';

import {
  TURMAS,
  PERFIL_ALUNO,
  PREFERENCIAS_ALUNO,
  COMENTARIOS_INICIAIS
} from '../data/comunidade.js';

import {
  bancoConectado,
  lerColecao,
  substituirColecao
} from '../services/banco.js';

import { pegar, pegarTodos, exibir } from '../utils/dom.js';

import { listar } from '../componentes/modelos.js';

import { listarPosts, obterCurtidas } from '../componentes/post.js';

import { erro } from '../utils/feedback.js';

import { lerSalvos, postsSalvos, postsDaColecao } from './salvos.js';

// Sem banco, as preferências ficam só na memória durante a sessão
let preferenciasEmMemoria = null;

// ---------- Números do aluno (vêm dos dados e do que ele fez) ----------

// Publicações do aluno no feed e nos murais
function minhasPublicacoesNosDados() {
  const todas = postsDaColecao('publicacoes').concat(postsDaColecao('mural'));

  return todas.filter(
    post => post.autor?.nome === PERFIS.aluno.usuario.nome
  );
}

function contarCurtidasRecebidas() {
  return minhasPublicacoesNosDados().reduce(
    (total, post) => total + obterCurtidas(post),
    0
  );
}

// Comentários e respostas que o aluno escreveu
function contarMeusComentarios() {
  const comentarios = bancoConectado()
    ? lerColecao('comentarios')
    : COMENTARIOS_INICIAIS;

  return comentarios.filter(
    comentario => comentario.autor === PERFIS.aluno.usuario.nome
  ).length;
}

// ---------- Gráfico "Minha participação" ----------

function montarParticipacao() {
  const valores = [
    { rotulo: 'Publicações no feed e nos murais', valor: minhasPublicacoesNosDados().length, cor: '' },
    { rotulo: 'Comentários e respostas', valor: contarMeusComentarios(), cor: 'azul' },
    { rotulo: 'Curtidas recebidas', valor: contarCurtidasRecebidas(), cor: 'ouro' },
    { rotulo: 'Publicações salvas', valor: postsSalvos().length, cor: '' }
  ];

  // A maior barra ocupa a linha toda; as outras são proporcionais a ela
  const maior = Math.max(...valores.map(item => item.valor));

  const barras = valores.map(item => {
    const percentual = maior > 0 ? Math.round(item.valor / maior * 100) : 0;

    return {
      rotulo: item.rotulo,
      valorTexto: String(item.valor),
      largura: 'width:' + percentual + '%',
      cor: item.cor
    };
  });

  listar('grafico-participacao', 'tpl-barra-grafico', barras);
}

// ---------- Conquistas ----------

function montarConquistas() {
  // Cada conquista é liberada por algo que existe nos dados
  const publicacoes = minhasPublicacoesNosDados();
  const maiorCurtida = Math.max(0, ...publicacoes.map(obterCurtidas));

  const edFisica = NOTAS_BIMESTRAIS.find(
    disciplina => disciplina.disciplina === 'Educação Física'
  );
  const notaMaximaEmEdFisica = Boolean(edFisica) && edFisica.notas.every(nota => nota === 10);

  const conquistas = [
    { icone: '✍️', titulo: 'Primeira publicação', detalhe: 'Publique algo na comunidade', feita: publicacoes.length >= 1 },
    { icone: '💬', titulo: 'Boa conversa', detalhe: 'Escreva um comentário ou uma resposta', feita: contarMeusComentarios() >= 1 },
    { icone: '🔖', titulo: 'Leitor atento', detalhe: 'Salve uma publicação', feita: lerSalvos().length >= 1 },
    { icone: '❤️', titulo: 'Querido da turma', detalhe: 'Receba 5 curtidas em uma publicação', feita: maiorCurtida >= 5 },
    { icone: '🏅', titulo: 'Nota máxima em Educação Física', detalhe: 'Tire 10 em todos os bimestres', feita: notaMaximaEmEdFisica },
    { icone: '🤖', titulo: 'Membro da Robótica', detalhe: 'Participe da comunidade de Robótica', feita: PERFIL_ALUNO.turmas.includes('Robótica') }
  ];

  const itens = conquistas.map(conquista => ({
    icone: conquista.icone,
    titulo: conquista.titulo,
    detalhe: conquista.detalhe,
    situacao: conquista.feita ? 'Conquistada' : 'Em andamento',
    variante: conquista.feita ? 'sucesso' : 'atencao'
  }));

  listar('lista-conquistas', 'tpl-conquista', itens);
}

// ---------- Salvos ----------

function atualizarSalvos() {
  const salvos = postsSalvos();

  listarPosts('posts-salvos', salvos);
  exibir(pegar('salvos-vazio'), salvos.length === 0);
}

// Gráfico e conquistas mudam quando o aluno publica, comenta, curte ou salva
function atualizarAtividade() {
  montarParticipacao();
  montarConquistas();
}

// ---------- Turmas ----------

function montarTurmasDoPerfil() {
  const cartoes = [];

  TURMAS.forEach((turma, indice) => {
    if (PERFIL_ALUNO.turmas.includes(turma.nome)) {
      cartoes.push({
        indice,
        icone: turma.icone,
        nome: turma.nome,
        membros: turma.membros + ' membros'
      });
    }
  });

  listar('turmas-do-perfil', 'tpl-cartao-turma', cartoes);
}

// ---------- Privacidade e notificações ----------

// Preferências atuais: o que está guardado por cima dos valores iniciais
function preferenciasAtuais() {
  const atuais = JSON.parse(JSON.stringify(PREFERENCIAS_ALUNO));

  const salvas = bancoConectado()
    ? lerColecao('preferenciasAluno')
    : preferenciasEmMemoria;

  if (salvas && typeof salvas === 'object' && !Array.isArray(salvas)) {
    Object.assign(atuais.privacidade, salvas.privacidade);
    Object.assign(atuais.notificacoes, salvas.notificacoes);
  }

  return atuais;
}

async function guardarPreferencias(preferencias) {
  if (bancoConectado()) {
    await substituirColecao('preferenciasAluno', preferencias);
  } else {
    preferenciasEmMemoria = preferencias;
  }
}

// Coloca nos campos da tela os valores das preferências e aplica as sugestões de IA
function mostrarPreferencias() {
  const preferencias = preferenciasAtuais();

  for (const campo of pegarTodos('[data-grupo]')) {
    const valor = preferencias[campo.dataset.grupo][campo.name];

    if (campo.type === 'checkbox') {
      campo.checked = Boolean(valor);
    } else {
      campo.value = valor;
    }
  }

  const iaLigada = preferencias.privacidade.sugestoesIA;
  pegar('ia-status').textContent = iaLigada ? 'ligadas' : 'desligadas';

  // Com as sugestões de IA desligadas, o card "Sugerido para você" some do feed
  const painelSugestao = pegar('painel-sugestao');
  if (painelSugestao !== null) {
    exibir(painelSugestao, iaLigada);
  }
}

export function montarPerfil(perfil) {
  if (perfil !== 'aluno') {
    const valores = FORMULARIOS_PERFIL[perfil] || {};

    for (const nomeDoCampo in valores) {
      const campo = document.querySelector(
        '#aba-perfil [name="' + nomeDoCampo + '"]'
      );

      if (campo) {
        campo.value = valores[nomeDoCampo];
      }
    }

    return;
  }

  const usuario = PERFIS.aluno.usuario;

  pegar('perfil-iniciais').textContent =
    usuario.iniciais;

  pegar('perfil-nome').textContent =
    usuario.nome;

  pegar('perfil-subtitulo').textContent =
    usuario.subtitulo;

  pegar('perfil-bio').textContent =
    PERFIL_ALUNO.bio;

  listar(
    'perfil-estatisticas',
    'tpl-estatistica',
    usuario.estatisticas
  );

  const publicacoes = bancoConectado()
    ? lerColecao('publicacoes')
    : [];

  const minhasPublicacoes = publicacoes.filter(
    post => post.autor?.nome === usuario.nome
  );

  listarPosts(
    'minhas-publicacoes',
    minhasPublicacoes
  );

  atualizarSalvos();
  atualizarAtividade();
  montarTurmasDoPerfil();
  mostrarPreferencias();

  // O feed avisa quando o aluno publica, comenta, curte ou salva algo
  document.addEventListener('cepi:atividade', function (evento) {
    if (evento.detail?.salvos) {
      atualizarSalvos();
    }
    atualizarAtividade();
  });
}

export const acoesPerfil = {
  // Abas do perfil: mostra só o painel escolhido em data-painel
  'trocar-aba-perfil': function (botao) {
    for (const aba of pegarTodos('.abas .aba')) {
      aba.classList.toggle('ativo', aba === botao);
    }

    for (const painel of pegarTodos('.painel-aba')) {
      painel.classList.toggle(
        'oculto',
        painel.id !== 'painel-perfil-' + botao.dataset.painel
      );
    }
  },

  // Caixas e opções de privacidade e notificações: guarda a mudança na hora
  'salvar-preferencia': async function (campo) {
    const preferencias = preferenciasAtuais();

    preferencias[campo.dataset.grupo][campo.name] =
      campo.type === 'checkbox' ? campo.checked : campo.value;

    try {
      await guardarPreferencias(preferencias);
    } catch (erroOriginal) {
      erro('Não foi possível salvar a preferência: ' + erroOriginal.message);
    }

    mostrarPreferencias();
  }
};