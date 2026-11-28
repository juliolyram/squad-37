// Professor: turmas, publicações, conversas, fila de moderação e relatório da Profª Marina Alves

export const POSTS_ESCOLA = [
  {
    autor: 'Lucas Mendes · Turma B', etiqueta: '✨ IA: Matemática', variante: 'atencao',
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
    icone: '🟩', nome: 'Turma B', serie: '2º ano · Ensino Médio', quantidade: 38, disciplina: 'Matemática',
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
    icone: '🟪', nome: 'Turma C', serie: '2º ano · Ensino Médio', quantidade: 35, disciplina: 'Matemática',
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

// O professor conversa apenas com a coordenação e com os responsáveis (não com alunos).
export const CHAT_PROFESSOR = {
  resposta: 'Obrigado, professora! 👍',
  conversas: [
    {
      iniciais: 'CO', nome: 'Coordenação', titulo: 'Coordenação · Coordenação Pedagógica',
      previa: 'Você: Bom dia! Tudo certo, lanço as notas...',
      mensagens: [
        { tipo: 'recebida', texto: 'Bom dia, professora! Lembrete: o fechamento das notas do bimestre é na próxima sexta.' },
        { tipo: 'enviada', texto: 'Bom dia! Tudo certo, lanço as notas até quinta.' }
      ]
    },
    {
      iniciais: 'RM', nome: 'Renata Mendes', titulo: 'Renata Mendes · Responsável pelo Lucas',
      previa: 'Boa tarde, professora! Como o Lucas...', naoLidas: 1,
      mensagens: [
        { tipo: 'recebida', texto: 'Boa tarde, professora! Como o Lucas está indo em Matemática?' }
      ]
    }
  ]
};

// Itens retidos pela IA. Os "tipo" combinam com os botões de filtro da tela de moderação
export const FILA_MODERACAO_PROFESSOR = [
  {
    tipo: 'comentario', etiqueta: 'Sinalizado pela IA · linguagem ofensiva', variante: 'perigo',
    origem: 'comentário · Turma B · há 3 horas', certeza: 94,
    citacao: 'O fulano é muito burro, nem sabe fazer a conta mais fácil kkkk',
    detalhe: 'Aluno anonimizado · oculto até você decidir',
    acoes: [
      { rotulo: 'Manter publicado', decisao: 'Mantido', estilo: 'contorno-verde' },
      { rotulo: 'Remover', decisao: 'Removido', estilo: 'contorno-vermelho' },
      { rotulo: 'Encaminhar à coordenação', decisao: 'Encaminhado à coordenação', estilo: '' }
    ]
  },
  {
    tipo: 'post', etiqueta: 'Revisão pedida pelo aluno', variante: 'informacao',
    origem: 'post · Turma B · há 1 hora',
    citacao: 'Quem vai no English Day? Para combinar a roupa de turma.',
    detalhe: 'Lucas Mendes · a IA marcou como "fora do tópico da aula", mas o aluno pediu revisão',
    acoes: [
      { rotulo: 'Aprovar e publicar', decisao: 'Aprovado e publicado', estilo: 'contorno-verde' },
      { rotulo: 'Não aprovar', decisao: 'Não aprovado', estilo: 'contorno-vermelho' }
    ]
  }
];

export const RESUMO_SEMANA_MODERACAO_PROFESSOR = [['12', 'itens moderados'], ['8', 'aprovados'], ['4', 'removidos']];

export const RELATORIO_SEMANAL = {
  indicadores: [['42', 'publicações nesta semana'], ['99', 'comentários em dúvidas'], ['12', 'itens moderados']],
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

// Valores iniciais do formulário de perfil (campos identificados por name no HTML)
export const FORMULARIO_PROFESSOR = {
  nome: 'Profª Marina Alves',
  email: 'marina.alves@cepi.edu.br',
  disciplina: 'Matemática · Turmas B e C · Colégio CEPI'
};
