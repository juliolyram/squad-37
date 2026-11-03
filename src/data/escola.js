// Dados da escola compartilhados entre os perfis: agenda, contato, notas, horários e calendário

export const EVENTOS = [
  { dia: '26', mes: 'set', titulo: 'Avaliação de Matemática', detalhe: 'Sala 12 · 07:30' },
  { dia: '30', mes: 'set', titulo: 'English Day', detalhe: 'Pátio Principal · Todo o dia' },
  { dia: '01', mes: 'out', titulo: 'Reunião de Pais', detalhe: 'Auditório · 19:00' }
];

export const CONTATO_SECRETARIA = [
  ['Endereço', 'Rua Ministro Nelson Hungria, 323, Luzia, Aracaju - SE'],
  ['Telefone', '(79) 3217-6617 / 99930-8564'],
  ['E-mail', 'secretaria@cepiexpansao.com.br']
];

// Boletim do aluno (visão do aluno)
export const NOTAS_BIMESTRAIS = [
  { disciplina: 'Matemática', notas: [8.5, 7.0, 9.0, 8.5], situacao: 'Aprovado' },
  { disciplina: 'Português', notas: [7.0, 8.0, 7.5, 8.0], situacao: 'Aprovado' },
  { disciplina: 'História', notas: [6.5, 5.5, 7.0, 6.0], situacao: 'Aprovado' },
  { disciplina: 'Geografia', notas: [7.5, 8.0, 8.5, 9.0], situacao: 'Aprovado' },
  { disciplina: 'Física', notas: [5.0, 6.0, 5.5, 6.5], situacao: 'Recuperação' },
  { disciplina: 'Inglês', notas: [9.0, 9.5, 9.0, 9.5], situacao: 'Aprovado' },
  { disciplina: 'Educação Física', notas: [10.0, 10.0, 10.0, 10.0], situacao: 'Aprovado' }
];

// Boletim do aluno (visão do responsável)
export const BOLETIM_TRIMESTRAL = [
  { disciplina: 'Matemática', medias: [8.5, 8.0], frequencia: '98%', situacao: 'Aprovado' },
  { disciplina: 'Língua Portuguesa', medias: [7.8, 8.2], frequencia: '95%', situacao: 'Aprovado' },
  { disciplina: 'História', medias: [9.0, 8.8], frequencia: '100%', situacao: 'Aprovado' },
  { disciplina: 'Física', medias: [6.5, 6.8], frequencia: '92%', situacao: 'Atenção' }
];

// Classe visual de cada situação
export const VARIANTE_SITUACAO = { 'Aprovado': 'sucesso', 'Atenção': 'atencao', 'Recuperação': 'atencao' };

export const HORARIOS = ['7:30', '8:20', '9:10', '10:20', '11:10'];

export const CORES_DISCIPLINA = {
  'Matemática': ['#E3F2FD', '#1565C0'], 'Português': ['#FFF3E0', '#E65100'],
  'História': ['#F3E5F5', '#6A1B9A'], 'Geografia': ['#E0F2F1', '#00695C'],
  'Inglês': ['#FFFDE7', '#F9A825'], 'Física': ['#FFEBEE', '#C62828'],
  'Ed. Física': ['#E8F5E9', '#2E7D32']
};

// Uma linha por horário, uma disciplina por dia da semana
export const GRADE_HORARIOS = [
  ['Matemática', 'Português', 'História', 'Geografia', 'Inglês'],
  ['Português', 'Matemática', 'Física', 'Matemática', 'História'],
  ['História', 'Geografia', 'Matemática', 'Português', 'Ed. Física'],
  ['Inglês', 'Física', 'Geografia', 'Inglês', 'Matemática'],
  ['Ed. Física', 'História', 'Inglês', 'Física', 'Geografia']
];

export const CALENDARIO = {
  ano: 2026, mes: 9, titulo: 'Outubro 2026',
  eventos: [
    { dia: 1, titulo: 'Reunião de pais e mestres' },
    { dia: 26, titulo: 'Prova de Matemática' },
    { dia: 30, titulo: 'English Day' }
  ]
};
