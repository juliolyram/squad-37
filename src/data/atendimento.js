// Atendimento: conversas, pedidos da secretaria, ocorrências, moderação e formulários de perfil

// parte de victor com o json

export const CHATS = {
  administracao: {
    conversas: [
      {
        iniciais: 'MS', nome: 'Marcos Santos', titulo: 'Marcos Santos · Responsável pelo Pedro',
        previa: 'Bom dia! O Pedro vai faltar amanhã...', naoLidas: 1,
        mensagens: [{ tipo: 'recebida', texto: 'Bom dia! O Pedro vai faltar amanhã por uma consulta. Preciso levar alguma declaração depois?' }]
      },
      {
        iniciais: 'CB', nome: 'Cláudia Beatriz', titulo: 'Cláudia Beatriz · Responsável pela Ana',
        previa: 'Obrigada! Passo aí amanhã de manhã.',
        mensagens: [
          { tipo: 'enviada', texto: 'Cláudia, a declaração de matrícula da Ana já está pronta na secretaria.' },
          { tipo: 'recebida', texto: 'Obrigada! Passo aí amanhã de manhã.' }
        ]
      },
      {
        iniciais: 'RM', nome: 'Renata Mendes', titulo: 'Renata Mendes · Responsável pelo Lucas',
        previa: 'Você: Olá, Renata! A autorização...',
        mensagens: [{ tipo: 'enviada', texto: 'Olá, Renata! A autorização do passeio ao Museu da Gente Sergipana já pode ser assinada pelo app, em Comunicados, até 03/10.' }]
      }
    ]
  },
  responsavel: {
    resposta: 'Mensagem recebida pela coordenação. Responderemos em breve!',
    conversas: [{
      iniciais: 'ES', nome: 'Secretaria e Professores', titulo: 'Canal Direto - Secretaria e Professores',
      mensagens: [
        { tipo: 'recebida', texto: 'Olá, Sra. Renata! O Lucas demonstrou um ótimo desempenho no trabalho de História.' },
        { tipo: 'enviada', texto: 'Que excelente notícia, Professor! Muito obrigada pelo acompanhamento.' }
      ]
    }]
  },
  aluno: {
    resposta: 'Recebido! 👍 Qualquer coisa, estou por aqui.',
    conversas: [
      { iniciais: 'MA', nome: 'Profª Marina Alves', mensagens: [
        { tipo: 'recebida', texto: 'Lucas, vi sua dúvida sobre a questão 7. O vértice é x = −b/2a. Quer que eu retome isso na aula de sexta?' },
        { tipo: 'enviada', texto: 'Pode ser, professora! Obrigado.' }
      ] },
      { iniciais: 'LM', nome: 'Laura Mendonça', mensagens: [
        { tipo: 'recebida', texto: 'Você vai no English Day?' },
        { tipo: 'enviada', texto: 'Vou! Bora junto então.' }
      ] },
      { iniciais: 'RT', nome: 'Rafael Teles', mensagens: [
        { tipo: 'recebida', texto: 'Manda a foto do trabalho de Física quando puder.' }
      ] },
      { iniciais: 'TB', nome: 'Turma B', mensagens: [
        { tipo: 'recebida', texto: 'Lembrete: prova de Matemática sexta-feira!' }
      ] }
    ]
  }
};

export const PEDIDOS = {
  emAnalise: [
    { titulo: 'Boletim do 2º bimestre', responsavel: 'Renata Mendes', aluno: 'Lucas Mendes', data: '25/09' },
    { titulo: 'Histórico escolar', responsavel: 'Marcos Santos', aluno: 'Pedro Santos', data: '26/09' }
  ],
  prontos: [
    { titulo: 'Declaração de matrícula', responsavel: 'Renata Mendes', aluno: 'Lucas Mendes', data: '22/09' }
  ]
};

export const DOCUMENTOS_SECRETARIA = [
  '2ª via de boletim', 'Declaração de matrícula', 'Requerimento de transferência', 'Comprovante de matrícula'
];

// Ocorrências administração (visão da administração)
export const OCORRENCIAS_TURMA = [
  { tipo: 'Elogio', variante: 'sucesso', aluno: 'Lucas Mendes', texto: 'Ajudou os colegas a resolver a lista de funções durante a aula.', data: '24/09', autor: 'Profª Marina Alves', ciente: false },
  { tipo: 'Atraso', variante: 'atencao', aluno: 'Lucas Mendes', texto: 'Chegou 15 minutos depois do início da primeira aula.', data: '15/09', autor: 'Coordenação Pedagógica', ciente: true },
  { tipo: 'Falta de material', variante: 'atencao', aluno: 'Pedro Santos', texto: 'Veio sem a apostila de Matemática.', data: '23/09', autor: 'Profª Marina Alves', ciente: false }
];

// Ocorrências do aluno (visão do aluno)
export const OCORRENCIAS_ALUNO = [
  { tipo: 'Positiva', variante: 'positiva', data: '15/09 · Matemática', texto: 'Excelente participação na correção coletiva da lista de revisão.' },
  { tipo: 'Atenção', variante: 'atencao', data: '10/09 · Física', texto: 'Entregou o exercício da pág. 42 com atraso. Reposição combinada para sexta.' },
  { tipo: 'Administrativa', variante: 'administrativa', data: '02/09 · Secretaria', texto: 'Atualização cadastral do responsável concluída.' }
];

const BOTOES_MANTER_REMOVER = [
  { rotulo: 'Manter', decisao: 'Mantido', estilo: 'contorno-verde' },
  { rotulo: 'Remover', decisao: 'Removido', estilo: 'contorno-vermelho' }
];

// Fila de moderação
export const FILA_MODERACAO = [
  {
    id: 'mod-adm-1',
    tipo: 'comentario', etiqueta: 'Sinalizado pela IA · linguagem ofensiva', variante: 'perigo',
    origem: 'comentário · Turma B · há 8 min', certeza: 84,
    citacao: 'cala a boca, ninguém perguntou tua opinião',
    detalhe: 'Pedro S. em resposta a Laura M. · oculto até você decidir',
    acoes: [
      { rotulo: 'Manter publicado', decisao: 'Mantido', estilo: 'contorno-verde' },
      { rotulo: 'Remover', decisao: 'Removido', estilo: 'contorno-vermelho' },
      { rotulo: 'Encaminhar à coordenação', decisao: 'Encaminhado à coordenação', estilo: '' }
    ]
  },
  {
    tipo: 'denuncia', etiqueta: 'Denúncia de aluno', variante: 'informacao',
    origem: 'post · Inglês · há 1 dia',
    citacao: 'Meme sem relação com a aula postado na comunidade de Inglês',
    detalhe: 'denunciado por 2 alunos',
    acoes: BOTOES_MANTER_REMOVER
  }
];

// Decisões que liberam ou removem um item. As outras (ex.: Encaminhado à coordenação)
// deixam o item ainda em revisão
export const DECISOES_APROVADAS = ['Mantido', 'Aprovado e publicado'];
export const DECISOES_REMOVIDAS = ['Removido', 'Não aprovado'];

export const RESUMO_SEMANA_MODERACAO = [['14', 'sinalizações'], ['9', 'mantidas'], ['3', 'removidas']];

// Resumo e ações do responsável
export const RESUMO_SEMANAL = {
  titulo: '✨ Resumo Semanal da IA · 22 a 26 de Setembro',
  texto: 'O aluno Lucas entregou todas as tarefas da semana. Ele participou das atividades em grupo e mantém excelente presença nas aulas.',
  indicadores: [['96%', 'frequência no mês'], ['4/4', 'atividades entregues'], ['8,2', 'média parcial']]
};

export const ACOES_RESPONSAVEL = [
  { icone: '📅', titulo: 'Reunião de Pais e Mestres', detalhe: 'Quarta-feira, 01/10 às 19:00 - Auditório', botao: 'Confirmar Presença', sucesso: 'Presença Confirmada' },
  { icone: '🏛️', titulo: 'Visita Técnica ao Museu', detalhe: 'Autorização pendente para o evento do dia 05/10', botao: 'Assinar Autorização', sucesso: 'Autorização Assinada' }
];

// Valores iniciais dos formulários de dados pessoais (campos identificados por name no HTML)
export const FORMULARIOS_PERFIL = {
  responsavel: { nome: 'Renata Mendes', email: 'renata.mendes@email.com', telefone: '(79) 99999-8888' }
};
