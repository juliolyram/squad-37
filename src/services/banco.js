// src/services/banco.js
// Serviço central de dados do CEPI Conecta.
// Mantém os dados no navegador e permite sincronizá-los com um arquivo JSON.

import {
  POSTS_FEED,
  POSTS_MURAL,
  COMUNICADOS,
  NOTICIAS,
  TAREFAS,
  ALBUNS,
  COMENTARIOS_INICIAIS,
  PREFERENCIAS_ALUNO
} from '../data/comunidade.js';

import {
  CHATS,
  PEDIDOS,
  DOCUMENTOS_SECRETARIA,
  OCORRENCIAS_TURMA,
  OCORRENCIAS_ALUNO,
  FILA_MODERACAO
} from '../data/atendimento.js';

import { EVENTOS } from '../data/escola.js';
import { MEMBROS_INICIAIS } from '../data/comunidade.js';

const CHAVE_LOCAL = 'cepi_conecta_banco';
const NOME_ARQUIVO = 'banco_de_dados.json';
const BANCO_IDB = 'cepi_conecta_arquivos';
const STORE_IDB = 'handles';
const ID_HANDLE = 'banco_principal';

let banco = null;
let arquivoHandle = null;
let inicializacao = null;
let filaGravacao = Promise.resolve();

// --------------------------------------------------
// FUNÇÕES INTERNAS
// --------------------------------------------------

function clonar(valor) {
  if (valor === undefined) return undefined;
  return JSON.parse(JSON.stringify(valor));
}

function gerarId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function dadosIniciais() {
  return {
    versao: VERSAO_ATUAL,
    atualizadoEm: new Date().toISOString(),

    publicacoes: [
      ...clonar(POSTS_FEED).map((item, indice) => ({
        ...item,
        id: item.id ?? `post-inicial-${indice + 1}`
      })),
      ...postsDeComunidades()
    ],

    mural: clonar(POSTS_MURAL).map((item, indice) => ({
      ...item,
      id: item.id ?? `mural-inicial-${indice + 1}`
    })),

    comentarios: clonar(COMENTARIOS_INICIAIS),
    curtidas: {},

    // Publicações salvas e preferências do aluno (perfil)
    salvos: [],
    preferenciasAluno: clonar(PREFERENCIAS_ALUNO),

    mensagens: clonar(CHATS),
    comunicados: clonar(COMUNICADOS),
    noticias: clonar(NOTICIAS),
    tarefas: clonar(TAREFAS),
    albuns: clonar(ALBUNS),
    eventos: clonar(EVENTOS),

    solicitacoes: clonar(PEDIDOS),
    documentosSecretaria: clonar(DOCUMENTOS_SECRETARIA),

    ocorrenciasTurma: clonar(OCORRENCIAS_TURMA),
    ocorrenciasAluno: clonar(OCORRENCIAS_ALUNO),

    filaModeracao: clonar(FILA_MODERACAO),

    // Fase 3: comunidades, denúncias e notificações
    membrosComunidades: clonar(MEMBROS_INICIAIS),
    denuncias: [],
    notificacoes: notificacoesIniciais()
  };
}

const VERSAO_ATUAL = 2;

function notificacoesIniciais() {
  const agora = Date.now();
  const antes = minutos => new Date(agora - minutos * 60000).toISOString();
  const n = (id, perfil, texto, detalhe, aba, minutos, alvoPostId) => ({
    id, perfil, texto, detalhe, aba, lida: false, criadoEm: antes(minutos),
    ...(alvoPostId ? { alvoPostId } : {})
  });
  return [
    n('notif-aluno-1', 'aluno', 'Profª Marina Alves fixou um aviso no feed', 'Prova de funções do 2º grau', 'feed', 60 * 5, 'post-inicial-1'),
    n('notif-aluno-2', 'aluno', 'Prazo chegando: lista de revisão de funções', 'Entrega em 26/09', 'agenda', 60 * 20),
    n('notif-aluno-3', 'aluno', 'Nova mensagem de Laura Mendonça', 'Você vai no English Day?', 'mensagens', 60 * 30),
    n('notif-responsavel-1', 'responsavel', 'Novo comunicado: Horário do Projeto Integrador', 'Publicado pela Coordenação', 'comunicados', 60 * 4),
    n('notif-responsavel-2', 'responsavel', 'Autorização do passeio ao museu pendente', 'Assinar até 03/10', 'inicio', 60 * 26),
    n('notif-administracao-1', 'administracao', 'Itens aguardando decisão na moderação', 'Comentário sinalizado pela IA e denúncia de aluno', 'moderacao', 60 * 2),
    n('notif-administracao-2', 'administracao', 'Novo pedido da secretaria: Boletim do 2º bimestre', 'Renata Mendes · aluno Lucas Mendes', 'solicitacoes', 60 * 9),
    n('notif-professor-1', 'professor', 'Nova dúvida do Lucas na Turma B', 'Questão 7 da lista · vértice', 'feed-escola', 60 * 3),
    n('notif-professor-2', 'professor', 'Itens da sua fila aguardam moderação', 'Revise as sinalizações das suas turmas', 'moderacao', 60 * 8)
  ];
}

// Posts iniciais das comunidades abertas: assim, ao entrar numa delas,
// o aluno vê algo novo aparecer no feed.
function postsDeComunidades() {
  const antes = horas => new Date(Date.now() - horas * 3600000).toISOString();
  const robo = { nome: 'Rafael Teles', iniciais: 'RT' };
  const laura = { nome: 'Laura Mendonça', iniciais: 'LM' };
  const prof = { nome: 'Profª Marina Alves', iniciais: 'MA' };
  return [
    { id: 'post-comunidade-om-1', autor: prof, criadoEm: antes(30), tags: ['Aviso', 'Olimpíada de Matemática'], turmaIds: ['OM'], curtidas: 6, texto: 'Inscrições abertas para a 2ª fase! Os treinos são aos sábados, às 9h, no laboratório 3.' },
    { id: 'post-comunidade-i-1', autor: laura, criadoEm: antes(20), tags: ['Dúvida', 'Inglês'], turmaIds: ['I'], curtidas: 2, texto: 'Alguém tem a lista de vocabulário do English Day? Quero revisar antes de sábado.' },
    { id: 'post-comunidade-e-1', autor: robo, criadoEm: antes(10), tags: ['Esportes'], turmaIds: ['E'], curtidas: 4, texto: 'Treino de vôlei na quadra amanhã, depois da aula. Quem vai?' },
    { id: 'post-comunidade-r-1', autor: robo, criadoEm: antes(7), tags: ['Robótica'], turmaIds: ['R'], curtidas: 9, texto: 'O braço robótico passou no teste de carga. Fotos na próxima reunião do clube!' }
  ];
}

// Atualiza arquivos criados em versões anteriores sem apagar nada.
function migrar(dados) {
  if ((dados.versao || 1) < 2) {
    const existentes = new Set((dados.publicacoes || []).map(item => item.id));
    dados.publicacoes = [
      ...(dados.publicacoes || []),
      ...postsDeComunidades().filter(item => !existentes.has(item.id))
    ];
  }
  dados.versao = VERSAO_ATUAL;
  return dados;
}

// Acrescenta somente coleções ausentes.
// Não substitui nem apaga informações que já estejam no arquivo.
function completarEstrutura(dados) {
  const padrao = dadosIniciais();

  for (const [chave, valor] of Object.entries(padrao)) {
    if (!(chave in dados)) {
      dados[chave] = clonar(valor);
    }
  }

  return migrar(dados);
}

function validarBanco(dados) {
  return (
    dados !== null &&
    typeof dados === 'object' &&
    !Array.isArray(dados)
  );
}

function lerLocalStorage() {
  try {
    const texto = localStorage.getItem(CHAVE_LOCAL);

    if (!texto) return null;

    const dados = JSON.parse(texto);

    return validarBanco(dados) ? dados : null;
  } catch {
    return null;
  }
}

function salvarLocalStorage() {
  try {
    localStorage.setItem(
      CHAVE_LOCAL,
      JSON.stringify(banco)
    );

    return true;
  } catch (erro) {
    console.error('Não foi possível salvar no armazenamento local:', erro);
    return false;
  }
}

// --------------------------------------------------
// INDEXEDDB — GUARDA A REFERÊNCIA DO ARQUIVO
// --------------------------------------------------

function abrirBancoHandles() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB não está disponível neste navegador.'));
      return;
    }

    const requisicao = indexedDB.open(BANCO_IDB, 1);

    requisicao.onupgradeneeded = () => {
      const db = requisicao.result;

      if (!db.objectStoreNames.contains(STORE_IDB)) {
        db.createObjectStore(STORE_IDB);
      }
    };

    requisicao.onsuccess = () => resolve(requisicao.result);
    requisicao.onerror = () => reject(requisicao.error);
  });
}

async function guardarHandle(handle) {
  const db = await abrirBancoHandles();

  return new Promise((resolve, reject) => {
    const transacao = db.transaction(STORE_IDB, 'readwrite');

    transacao.objectStore(STORE_IDB).put(handle, ID_HANDLE);

    transacao.oncomplete = () => {
      db.close();
      resolve(true);
    };

    transacao.onerror = () => {
      db.close();
      reject(transacao.error);
    };
  });
}

async function recuperarHandle() {
  const db = await abrirBancoHandles();

  return new Promise((resolve, reject) => {
    const transacao = db.transaction(STORE_IDB, 'readonly');
    const requisicao = transacao.objectStore(STORE_IDB).get(ID_HANDLE);

    requisicao.onsuccess = () => {
      const handle = requisicao.result ?? null;
      db.close();
      resolve(handle);
    };

    requisicao.onerror = () => {
      db.close();
      reject(requisicao.error);
    };
  });
}

// --------------------------------------------------
// LEITURA E GRAVAÇÃO
// --------------------------------------------------

async function gravarArquivo() {
  if (!arquivoHandle || !banco) return false;

  const permissao = await arquivoHandle.queryPermission({
    mode: 'readwrite'
  });

  if (permissao !== 'granted') {
    throw new Error(
      'O navegador precisa de autorização para gravar no arquivo JSON. ' +
      'Clique em conectar o banco novamente.'
    );
  }

  const gravador = await arquivoHandle.createWritable();

  try {
    await gravador.write(
      JSON.stringify(banco, null, 2)
    );
  } finally {
    await gravador.close();
  }

  return true;
}

async function salvarBanco() {
  if (!banco) {
    throw new Error('O banco ainda não foi inicializado.');
  }

  banco.atualizadoEm = new Date().toISOString();

  // Salva primeiro a cópia local.
  const salvoLocalmente = salvarLocalStorage();

  if (!salvoLocalmente) {
    throw new Error(
      'Não foi possível salvar os dados no armazenamento do navegador.'
    );
  }

  // Organiza as gravações para impedir que operações simultâneas
  // escrevam no arquivo ao mesmo tempo.
  filaGravacao = filaGravacao
    .catch(() => {})
    .then(async () => {
      if (arquivoHandle) {
        await gravarArquivo();
      }
    });

  await filaGravacao;

  return true;
}

// --------------------------------------------------
// INICIALIZAÇÃO
// --------------------------------------------------

export async function inicializarBanco() {
  if (inicializacao) {
    return inicializacao;
  }

  inicializacao = (async () => {
    // 1. Prioriza os dados que já foram salvos no navegador.
    const dadosLocais = lerLocalStorage();

    if (dadosLocais) {
      banco = completarEstrutura(dadosLocais);
      // Guarda já o resultado da migração (coleções novas e posts iniciais).
      salvarLocalStorage();
      return clonar(banco);
    }

    // 2. Tenta carregar o JSON inicial do projeto.
    try {
      const resposta = await fetch(
        new URL('../data/banco_de_dados.json', import.meta.url)
      );

      if (resposta.ok) {
        const dadosArquivo = await resposta.json();

        if (validarBanco(dadosArquivo)) {
          banco = completarEstrutura(dadosArquivo);
          salvarLocalStorage();
          return clonar(banco);
        }
      }
    } catch {
      // Se o JSON inicial não estiver disponível,
      // o projeto começa com os dados demonstrativos.
    }

    // 3. Último recurso: dados demonstrativos.
    banco = dadosIniciais();
    salvarLocalStorage();

    return clonar(banco);
  })();

  try {
    return await inicializacao;
  } catch (erro) {
    inicializacao = null;
    throw erro;
  }
}

// Tenta recuperar a referência do arquivo em uma visita posterior.
// A permissão só é solicitada novamente quando o usuário interage.
export async function restaurarConexaoBanco() {
  if (!('showSaveFilePicker' in window)) return false;

  try {
    const handle = await recuperarHandle();
    if (!handle) return false;

    const permissao = await handle.queryPermission({ mode: 'readwrite' });
    if (permissao !== 'granted') return false;

    const arquivo = await handle.getFile();
    const texto = await arquivo.text();
    if (!texto.trim()) return false;

    const dadosArquivo = JSON.parse(texto);
    if (!validarBanco(dadosArquivo)) return false;

    const dadosLocais = lerLocalStorage();
    const dataArquivo = Date.parse(dadosArquivo.atualizadoEm || '') || 0;
    const dataLocal = Date.parse(dadosLocais?.atualizadoEm || '') || 0;

    arquivoHandle = handle;

    // Evita perder publicações recentes: se o navegador tiver uma cópia
    // mais nova que o JSON, mantém a cópia local e sincroniza o arquivo.
    if (dadosLocais && dataLocal > dataArquivo) {
      banco = completarEstrutura(dadosLocais);
      await gravarArquivo();
    } else {
      banco = completarEstrutura(dadosArquivo);
      salvarLocalStorage();
    }

    return true;
  } catch (erroRestauracao) {
    console.warn('Não foi possível restaurar a conexão com o JSON:', erroRestauracao);
    arquivoHandle = null;
    return false;
  }
}

// --------------------------------------------------
// CONEXÃO COM ARQUIVO JSON
// --------------------------------------------------

export async function conectarBanco() {
  if (!('showSaveFilePicker' in window)) {
    throw new Error(
      'Seu navegador não oferece suporte à seleção de arquivos. ' +
      'Utilize uma versão atualizada do Chrome ou Edge e abra o projeto em localhost.'
    );
  }

  await inicializarBanco();

  const handle = await window.showSaveFilePicker({
    suggestedName: NOME_ARQUIVO,
    types: [
      {
        description: 'Arquivo de dados JSON',
        accept: { 'application/json': ['.json'] }
      }
    ]
  });

  const permissao = await handle.requestPermission({
    mode: 'readwrite'
  });

  if (permissao !== 'granted') {
    throw new Error('Permissão para gravar no arquivo não concedida.');
  }

  const arquivo = await handle.getFile();
  const texto = await arquivo.text();

  if (texto.trim()) {
    let dados;

    try {
      dados = JSON.parse(texto);
    } catch {
      throw new Error(
        `O arquivo "${arquivo.name}" contém JSON inválido. ` +
        'Os dados atuais foram preservados.'
      );
    }

    if (!validarBanco(dados)) {
      throw new Error(
        'O arquivo JSON precisa conter um objeto válido.'
      );
    }

    const dadosLocais = lerLocalStorage();
    const dataArquivo = Date.parse(dados.atualizadoEm || '') || 0;
    const dataLocal = Date.parse(dadosLocais?.atualizadoEm || '') || 0;

    // Mantém a versão mais recente para não sobrescrever publicações
    // novas que ainda estejam somente no armazenamento do navegador.
    banco = completarEstrutura(
      dadosLocais && dataLocal > dataArquivo ? dadosLocais : dados
    );
  }

  // Se o arquivo estiver vazio, mantém os dados já carregados no navegador.
  arquivoHandle = handle;

  await guardarHandle(handle);
  await salvarBanco();

  return {
    arquivo: arquivo.name,
    colecoes: Object.keys(banco).length
  };
}

// --------------------------------------------------
// CONSULTAS
// --------------------------------------------------

export function bancoConectado() {
  return banco !== null;
}

export function arquivoConectado() {
  return arquivoHandle !== null;
}

export function lerBanco() {
  if (!banco) {
    throw new Error('Inicialize o banco antes de consultar os dados.');
  }

  return clonar(banco);
}

export function lerColecao(nome) {
  if (!banco) {
    throw new Error('Inicialize o banco antes de consultar os dados.');
  }

  if (!(nome in banco)) {
    return [];
  }

  return clonar(banco[nome]);
}

export function buscarPorId(nome, id) {
  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    return null;
  }

  return registros.find(
    registro => String(registro.id) === String(id)
  ) ?? null;
}

export function filtrar(nome, criterio) {
  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    return [];
  }

  return registros.filter(criterio);
}

// --------------------------------------------------
// MANIPULAÇÃO DE DADOS — CRUD
// --------------------------------------------------

export async function substituirColecao(nome, valor) {
  if (!banco) {
    throw new Error('Inicialize o banco antes de alterar os dados.');
  }

  if (!nome || typeof nome !== 'string') {
    throw new Error('Nome de coleção inválido.');
  }

  banco[nome] = clonar(valor);

  await salvarBanco();

  return lerColecao(nome);
}

export async function inserir(nome, registro) {
  if (!registro || typeof registro !== 'object' || Array.isArray(registro)) {
    throw new Error('O registro informado é inválido.');
  }

  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    throw new Error(`A coleção "${nome}" não é uma lista.`);
  }

  const novo = {
    ...clonar(registro),
    id: registro.id ?? gerarId()
  };

  const idExiste = registros.some(
    item => String(item.id) === String(novo.id)
  );

  if (idExiste) {
    throw new Error(`Já existe um registro com o identificador "${novo.id}".`);
  }

  registros.push(novo);

  await substituirColecao(nome, registros);

  return clonar(novo);
}

export async function atualizar(nome, id, alteracoes) {
  if (!alteracoes || typeof alteracoes !== 'object' || Array.isArray(alteracoes)) {
    throw new Error('As alterações informadas são inválidas.');
  }

  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    throw new Error(`A coleção "${nome}" não é uma lista.`);
  }

  const indice = registros.findIndex(
    item => String(item.id) === String(id)
  );

  if (indice === -1) {
    throw new Error(`Registro "${id}" não encontrado em "${nome}".`);
  }

  registros[indice] = {
    ...registros[indice],
    ...clonar(alteracoes),
    id: registros[indice].id
  };

  await substituirColecao(nome, registros);

  return clonar(registros[indice]);
}

export async function excluir(nome, id) {
  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    throw new Error(`A coleção "${nome}" não é uma lista.`);
  }

  const restantes = registros.filter(
    item => String(item.id) !== String(id)
  );

  if (restantes.length === registros.length) {
    return false;
  }

  await substituirColecao(nome, restantes);

  return true;
}

// --------------------------------------------------
// EXPORTAÇÃO E IMPORTAÇÃO
// --------------------------------------------------

export function exportarJSON() {
  if (!banco) {
    throw new Error('Inicialize o banco antes de exportar.');
  }

  const conteudo = JSON.stringify(banco, null, 2);
  const arquivo = new Blob(
    [conteudo],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(arquivo);
  const link = document.createElement('a');

  link.href = url;
  link.download = NOME_ARQUIVO;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importarJSON(arquivo) {
  if (!arquivo) {
    throw new Error('Nenhum arquivo foi informado.');
  }

  const texto = await arquivo.text();

  let dados;

  try {
    dados = JSON.parse(texto);
  } catch {
    throw new Error('O arquivo selecionado não contém um JSON válido.');
  }

  if (!validarBanco(dados)) {
    throw new Error('A estrutura do arquivo JSON é inválida.');
  }

  banco = completarEstrutura(dados);

  await salvarBanco();

  return clonar(banco);
}