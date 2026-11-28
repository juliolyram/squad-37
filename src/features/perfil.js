// src/features/perfil.js
// Tela de perfil de todos os perfis: capa, privacidade e notificações.
// Publicações, conquistas, salvos e turmas aparecem só para o aluno.

import { PERFIS, INFO_PERFIL, PREFERENCIAS_PADRAO } from '../data/perfis.js';

import { TURMAS_PROFESSOR } from '../data/professor.js';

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

import { ehMembro, ehRestrita, quantidadeDeMembros } from '../services/comunidades.js';

// Cada perfil guarda as próprias preferências (a do aluno mantém o nome antigo)
const COLECAO_PREFERENCIAS = {
  aluno: 'preferenciasAluno',
  responsavel: 'preferenciasResponsavel',
  administracao: 'preferenciasAdministracao',
  professor: 'preferenciasProfessor'
};

let perfilAtual = 'aluno';

// Sem banco, as preferências ficam só na memória durante a sessão
const preferenciasEmMemoria = {};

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
    { titulo: 'Primeira publicação', detalhe: 'Publique algo na comunidade', feita: publicacoes.length >= 1 },
    { titulo: 'Boa conversa', detalhe: 'Escreva um comentário ou uma resposta', feita: contarMeusComentarios() >= 1 },
    { titulo: 'Leitor atento', detalhe: 'Salve uma publicação', feita: lerSalvos().length >= 1 },
    { titulo: 'Querido da turma', detalhe: 'Receba 5 curtidas em uma publicação', feita: maiorCurtida >= 5 },
    { titulo: 'Nota máxima em Educação Física', detalhe: 'Tire 10 em todos os bimestres', feita: notaMaximaEmEdFisica },
    { titulo: 'Membro da Robótica', detalhe: 'Participe da comunidade de Robótica', feita: ehMembro('R') }
  ];

  const itens = conquistas.map(conquista => ({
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
  montarTurmasDoPerfil();
}

// ---------- Turmas ----------

// Comunidades em que o aluno participa agora (muda quando ele entra ou sai de uma)
function montarTurmasDoPerfil() {
  const cartoes = [];

  TURMAS.forEach((turma, indice) => {
    if (ehMembro(turma.sigla)) {
      cartoes.push({
        indice,
        icone: turma.icone,
        nome: turma.nome,
        membros: quantidadeDeMembros(turma) + ' membros',
        classeCartao: ehRestrita(turma) ? 'comunidade-restrita' : 'comunidade-participando',
        classeTipo: ehRestrita(turma) ? 'tipo-restrita' : 'tipo-participando',
        tipoTexto: ehRestrita(turma) ? 'Sua turma' : '✓ Você participa',
        botoes: [
          { rotulo: 'Abrir', acao: 'abrir-turma', indice, rotuloAcessivel: 'Abrir ' + turma.nome }
        ]
      });
    }
  });

  listar('turmas-do-perfil', 'tpl-cartao-turma', cartoes);
}

// ---------- Privacidade e notificações ----------

// Preferências atuais: o que está guardado por cima dos valores iniciais
function preferenciasAtuais() {
  const iniciais = perfilAtual === 'aluno' ? PREFERENCIAS_ALUNO : PREFERENCIAS_PADRAO;
  const atuais = JSON.parse(JSON.stringify(iniciais));

  const salvas = bancoConectado()
    ? lerColecao(COLECAO_PREFERENCIAS[perfilAtual])
    : preferenciasEmMemoria[perfilAtual];

  if (salvas && typeof salvas === 'object' && !Array.isArray(salvas)) {
    Object.assign(atuais.privacidade, salvas.privacidade);
    Object.assign(atuais.notificacoes, salvas.notificacoes);
  }

  return atuais;
}

async function guardarPreferencias(preferencias) {
  if (bancoConectado()) {
    await substituirColecao(COLECAO_PREFERENCIAS[perfilAtual], preferencias);
  } else {
    preferenciasEmMemoria[perfilAtual] = preferencias;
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

// Números mostrados na capa de quem não é aluno
function estatisticasDoPerfil(perfil) {
  if (perfil === 'professor') {
    const alunos = TURMAS_PROFESSOR.reduce((total, turma) => total + turma.quantidade, 0);

    return [
      { valor: String(TURMAS_PROFESSOR.length), rotulo: 'turmas' },
      { valor: String(alunos), rotulo: 'alunos' }
    ];
  }

  return INFO_PERFIL[perfil].estatisticas;
}

export function montarPerfil(perfil) {
  perfilAtual = perfil;

  const usuario = PERFIS[perfil].usuario;

  pegar('perfil-iniciais').textContent = usuario.iniciais;
  pegar('perfil-nome').textContent = usuario.nome;
  pegar('perfil-subtitulo').textContent = usuario.subtitulo;

  if (perfil !== 'aluno') {
    const info = INFO_PERFIL[perfil];

    pegar('perfil-bio').textContent = info.bio;
    pegar('perfil-contatos').textContent = info.contatos
      .map(([rotulo, valor]) => rotulo + ': ' + valor)
      .join(' · ');

    listar('perfil-estatisticas', 'tpl-estatistica', estatisticasDoPerfil(perfil));
    mostrarPreferencias();
    return;
  }

  pegar('perfil-bio').textContent = PERFIL_ALUNO.bio;

  listar('perfil-estatisticas', 'tpl-estatistica', usuario.estatisticas);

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