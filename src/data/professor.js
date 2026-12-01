// Professor: turmas, publicações, relatório da Profª Marina Alves

export const POSTS_ESCOLA = [
  {
    autor: 'Lucas Mendes · Turma B', etiqueta: 'IA: Matemática', variante: 'atencao',
    texto: 'Alguém consegue explicar a questão 7 da lista? Não entendi como achar o vértice da parábola.',
    detalhe: 'Enviado há 2 horas · 3 comentários'
  },
  {
    autor: 'Coordenação Pedagógica', etiqueta: 'Aviso Geral', variante: 'informacao',
    texto: 'O 2º ano B se destacou na feira de ciências com o projeto de captação de água da chuva!',
    detalhe: 'Enviado ontem às 15:30'
  }
];

export const TURMAS_PROFESSOR = [
  {
    icone: 'TB', nome: 'Turma B', serie: '2º ano · Ensino Médio', quantidade: 38, disciplina: 'Matemática',
    alunos: [
      { nome: 'Lucas Mendes', detalhe: '1 dúvida aberta' },
      { nome: 'Ana Beatriz', detalhe: 'sem pendências' },
      { nome: 'Pedro Santos', detalhe: 'sem pendências' },
      { nome: 'Laura Mendonça', detalhe: 'sem pendências' },
      { nome: 'Rafael Teles', detalhe: 'sem pendências' }
    ],
    duvidas: [
      {
        autor: 'Lucas Mendes', etiqueta: 'Matemática', variante: 'atencao',
        texto: 'Alguém consegue explicar a questão 7 da lista? Não entendi como achar o vértice da parábola.',
        detalhe: 'Enviado há 2 horas · 3 comentários'
      }
    ]
  },
  {
    icone: 'TC', nome: 'Turma C', serie: '2º ano · Ensino Médio', quantidade: 35, disciplina: 'Matemática',
    alunos: [
      { nome: 'Beatriz Lima', detalhe: 'sem pendências' },
      { nome: 'Caio Ferreira', detalhe: '1 dúvida aberta' },
      { nome: 'Marina Souza', detalhe: 'sem pendências' },
      { nome: 'Tiago Andrade', detalhe: 'sem pendências' }
    ],
    duvidas: [
      {
        autor: 'Caio Ferreira', etiqueta: 'Matemática', variante: 'atencao',
        texto: 'Como saber se a parábola tem a concavidade para cima ou para baixo?',
        detalhe: 'Enviado ontem · 1 comentário'
      }
    ]
  }
];

export const RELATORIO_SEMANAL = {
  indicadores: [['42', 'publicações nesta semana'], ['99', 'comentários em dúvidas']],
  // cor: '' = verde, 'azul' ou 'ouro'
  disciplinas: [
    { rotulo: 'Matemática', valor: 44, cor: '' },
    { rotulo: 'Inglês', valor: 28, cor: 'azul' },
    { rotulo: 'Robótica', valor: 18, cor: 'ouro' }
  ]
};

// Publicações da semana em cada comunidade (exemplo). A soma é 42, o mesmo número do
// indicador "publicações nesta semana". Os nomes são iguais aos de TURMAS (data/comunidade.js)
export const PARTICIPACAO_COMUNIDADES = [
  { nome: 'Turma B', publicacoes: 18, cor: '' },
  { nome: 'Turma C', publicacoes: 11, cor: 'azul' },
  { nome: 'Robótica', publicacoes: 6, cor: 'ouro' },
  { nome: 'Inglês', publicacoes: 4, cor: '' },
  { nome: 'Olimpíada de Matemática', publicacoes: 3, cor: 'azul' }
];
