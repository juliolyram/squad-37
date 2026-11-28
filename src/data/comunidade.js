// Conteúdo da comunidade (área do aluno) e comunicados da escola

// tipo "turma": comunidade restrita (só entra quem é da turma).
// tipo "aberta": clubes, esportes e olimpíadas, qualquer aluno pode entrar e sair.
export const TURMAS = [
  { sigla: 'TA', nome: 'Turma A', icone: '🟦', membros: 32, tipo: 'turma' },
  { sigla: 'TB', nome: 'Turma B', icone: '🟩', membros: 30, tipo: 'turma' },
  { sigla: 'TC', nome: 'Turma C', icone: '🟪', membros: 28, tipo: 'turma' },
  { sigla: 'R', nome: 'Robótica', icone: '🤖', membros: 16, tipo: 'aberta' },
  { sigla: 'I', nome: 'Inglês', icone: '🇬🇧', membros: 24, tipo: 'aberta' },
  { sigla: 'E', nome: 'Esportes', icone: '⚽', membros: 21, tipo: 'aberta' },
  { sigla: 'OM', nome: 'Olimpíada de Matemática', icone: '🧮', membros: 18, tipo: 'aberta' }
];

// Comunidades em que o Lucas já está no começo (a Turma B é a dele).
export const MEMBROS_INICIAIS = ['TB', 'R'];
export const TURMA_DO_ALUNO = 'TB';

const PROFESSORA = { nome: 'Profª Marina Alves', iniciais: 'MA' };
const LUCAS = { nome: 'Lucas Mendes', iniciais: 'LM' };

export const POSTS_FEED = [
  {
    autor: PROFESSORA, tempo: 'há 2 dias', tags: ['Aviso fixado', 'Matemática'], curtidas: 12,
    texto: 'Pessoal, a prova de funções do 2º grau ficou para sexta (26/09). Deixei a lista de revisão aqui e na comunidade da turma.',
    anexo: '📄 lista-revisao-funcoes.pdf'
  },
  {
    autor: LUCAS, tempo: 'há 2 dias', tags: ['Dúvida', 'Matemática', 'classificado pela IA'], curtidas: 5,
    texto: 'Alguém consegue explicar a questão 7 da lista? Não entendi como achar o vértice.'
  }
];

export const POSTS_MURAL = [
  {
    autor: PROFESSORA, tempo: 'há 3 dias', tags: ['Aviso'], curtidas: 8,
    texto: 'Bem-vindos ao mural! Usem este espaço para dúvidas e combinados da turma.'
  },
  {
    autor: LUCAS, tempo: 'há 1 dia', tags: ['Combinado'], curtidas: 3,
    texto: 'Galera, quem terminou os exercícios pode compartilhar as respostas aqui pra conferirmos juntos.'
  }
];

export const ALBUNS = [
  { nome: 'Feira de Ciências', fotos: 24, cores: ['#66BB6A', '#1B5E20'] },
  { nome: 'English Day', fotos: 18, cores: ['#42A5F5', '#1565C0'] },
  { nome: 'Olimpíada de Matemática', fotos: 12, cores: ['#FFA726', '#E65100'] },
  { nome: 'Gincana 2026', fotos: 31, cores: ['#AB47BC', '#6A1B9A'] },
  { nome: 'Formatura do 3º ano', fotos: 40, cores: ['#EF5350', '#C62828'] },
  { nome: 'Aula de campo — Museu', fotos: 15, cores: ['#26C6DA', '#00695C'] }
];

export const NOTICIAS = [
  { tag: 'Evento', data: '12/09', titulo: 'Feira de Ciências 2026', texto: 'Inscrições abertas até 30/09. Projetos podem ser individuais ou em duplas, com orientação de um professor.' },
  { tag: 'Campanha', data: '08/09', titulo: 'Campanha do agasalho', texto: 'Traga agasalhos em bom estado até o fim do mês. As doações vão para instituições parceiras do bairro.' },
  { tag: 'Conquista', data: '05/09', titulo: 'Classificados na Olimpíada de Matemática', texto: 'Nove alunos do CEPI passaram para a segunda fase. Treinos aos sábados, no laboratório 3.' }
];

export const COMUNICADOS = [
  { titulo: 'Horário do Projeto Integrador', texto: 'Informamos que a partir do dia 28/09, as monitorias de Matemática serão estendidas até as 17:30h.', meta: 'Publicado em 20 de Setembro pela Coordenação' },
  { titulo: 'Campanha de Vacinação na Escola', texto: 'Traga a carteira de vacinação do seu filho atualizada para a verificação anual de saúde.', meta: 'Publicado em 18 de Setembro pela Enfermagem' }
];

export const TAREFAS = [
  { titulo: 'Lista de revisão de funções', disciplina: 'Matemática', entrega: '26/09' },
  { titulo: 'Redação — tema livre', disciplina: 'Português', entrega: '29/09' },
  { titulo: 'Exercícios de Física, pág. 42', disciplina: 'Física', entrega: '02/10' },
  { titulo: 'Leitura: capítulo 5 de História', disciplina: 'História', entrega: '03/10' }
];

export const SUGESTAO = { sigla: 'OM', titulo: 'Olimpíada de Matemática', detalhe: 'inscrições abertas' };

export const ANIVERSARIANTES = [
  { titulo: 'Laura Mendonça', detalhe: 'hoje' },
  { titulo: 'Rafael Teles', detalhe: 'sexta' }
];

export const PERFIL_ALUNO = {
  bio: 'Estudante do 2º ano EM · apaixonado por robótica e matemática 🤖',
  // Turmas em que o aluno participa (nomes iguais aos de TURMAS)
  turmas: ['Turma B', 'Robótica', 'Inglês', 'Olimpíada de Matemática']
};

// Valores iniciais das preferências do aluno (a tela Perfil guarda as mudanças no banco)
export const PREFERENCIAS_ALUNO = {
  privacidade: {
    responsavelNotas: true, responsavelOcorrencias: true, responsavelPublicacoes: false,
    mensagens: 'colegas',   // todos, colegas ou professores
    sugestoesIA: true
  },
  notificacoes: { publicacoes: true, prazos: true, professores: true, novidades: false }
};

// Comentários que já existem nos posts. "paiId" é o id do comentário respondido (null = comentário solto).
// "moderacaoId" liga o comentário a um item da fila de moderação: enquanto ninguém decidir,
// ele fica "em revisão" e só o autor vê
export const COMENTARIOS_INICIAIS = [
  { id: 'comentario-inicial-1', postId: 'post-inicial-2', paiId: null, autorId: 'aluno-laura-mendonca', autor: 'Laura Mendonça', texto: 'Também fiquei com dúvida nessa, alguém sabe?', criadoEm: '2026-09-24T10:00:00.000Z' },
  { id: 'comentario-inicial-2', postId: 'post-inicial-2', paiId: 'comentario-inicial-1', autorId: 'aluno-pedro-santos', autor: 'Pedro Santos', texto: 'cala a boca, ninguém perguntou tua opinião', criadoEm: '2026-09-24T10:05:00.000Z', moderacaoId: 'mod-adm-1' }
];

// Palavras que fazem a verificação de texto sinalizar um comentário como ofensivo (sem acento)
export const PALAVRAS_OFENSIVAS = [
  'burro', 'burra', 'idiota', 'imbecil', 'estupido', 'estupida', 'babaca', 'otario',
  'vagabundo', 'lixo', 'cala a boca'
];
