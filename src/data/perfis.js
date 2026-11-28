// Perfis de acesso: usuário logado e tela inicial.
// O menu, o topo e as colunas de cada perfil estão no public/index.html (atributo data-perfis).

export const PERFIS = {
  aluno: {
    modulo: 'Módulo Aluno', inicial: 'feed',
    busca: 'Buscar publicações, turmas ou notícias da escola...',
    usuario: {
      iniciais: 'LM', nome: 'Lucas Mendes', subtitulo: '2º ano do Ensino Médio · Turma B',
      estatisticas: [{ valor: '142', rotulo: 'conexões' }, { valor: '27', rotulo: 'publicações', chave: 'publicacoes' }]
    }
  },
  responsavel: {
    modulo: 'Módulo Responsável', inicial: 'inicio',
    busca: 'Buscar comunicados ou avisos da escola...',
    usuario: { iniciais: 'RM', nome: 'Renata Mendes', subtitulo: 'Resp. por Lucas Mendes' }
  },
  administracao: {
    modulo: 'Módulo Administração', inicial: 'painel',
    busca: 'Buscar pedidos, ocorrências ou moderação...',
    usuario: { iniciais: 'AD', nome: 'Administração CEPI', subtitulo: 'Secretaria e coordenação' }
  },
  professor: {
    modulo: 'Módulo Professor', inicial: 'feed-escola',
    busca: 'Buscar turmas, dúvidas, publicações...',
    usuario: { iniciais: 'MA', nome: 'Profª Marina Alves', subtitulo: 'Matemática · Turmas B e C' }
  }
};

// Informações mostradas na capa do perfil de quem não é aluno
// (a bio do aluno fica em PERFIL_ALUNO, em data/comunidade.js)
export const INFO_PERFIL = {
  responsavel: {
    bio: 'Responsável por Lucas Mendes · 2º ano do Ensino Médio',
    contatos: [['E-mail', 'renata.mendes@email.com'], ['Telefone', '(79) 99999-8888']],
    estatisticas: [{ valor: '1', rotulo: 'aluno vinculado' }]
  },
  administracao: {
    bio: 'Equipe de secretaria e coordenação do CEPI Expansão',
    contatos: [['E-mail', 'secretaria@cepiexpansao.com.br'], ['Setor', 'Secretaria e coordenação']],
    estatisticas: []
  },
  professor: {
    bio: 'Professora de Matemática do 2º ano do Ensino Médio',
    contatos: [['E-mail', 'marina.alves@cepi.edu.br']],
    estatisticas: []   // turmas e alunos são calculados a partir de TURMAS_PROFESSOR
  }
};

// Valores iniciais das preferências de responsável, administração e professor
export const PREFERENCIAS_PADRAO = {
  privacidade: { mensagens: 'todos', sugestoesIA: true },
  notificacoes: { publicacoes: true, prazos: true, novidades: false }
};

