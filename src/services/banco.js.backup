// Banco de dados JSON local do CEPI Conecta.
// O usuário seleciona um arquivo JSON para armazenar os dados.

import {
  POSTS_FEED,
  POSTS_MURAL,
  COMUNICADOS,
  NOTICIAS,
  TAREFAS,
  ALBUNS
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

const NOME_ARQUIVO = 'banco_de_dados.json';

let arquivoHandle = null;
let banco = null;

let gravacaoPendente = Promise.resolve();

function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

function dadosIniciais() {
  return {
    versao: 1,
    atualizadoEm: new Date().toISOString(),

    publicacoes: clonar(POSTS_FEED).map((item, i) => ({
      id: `post-inicial-${i + 1}`,
      ...item
    })),

    mural: clonar(POSTS_MURAL).map((item, i) => ({
      id: `mural-inicial-${i + 1}`,
      ...item
    })),

    comentarios: [],
    curtidas: {},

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

    filaModeracao: clonar(FILA_MODERACAO)
  };
}

export function bancoConectado() {
  const conectado = arquivoHandle !== null && banco !== null;

  console.log('Estado do banco:', {
    arquivoHandleExiste: arquivoHandle !== null,
    bancoExiste: banco !== null,
    conectado
  });

  return conectado;
}

export async function conectarBanco() {
  if (!('showSaveFilePicker' in window)) {
    throw new Error(
      'Seu navegador não oferece suporte à seleção de arquivos. ' +
      'Utilize uma versão atualizada do Google Chrome ou Microsoft Edge.'
    );
  }

  const handle = await window.showSaveFilePicker({
    suggestedName: NOME_ARQUIVO,

    types: [
      {
        description: 'Arquivo de dados JSON',
        accept: {
          'application/json': ['.json']
        }
      }
    ]
  });

  const arquivo = await handle.getFile();
  const texto = await arquivo.text();

  if (texto.trim()) {
    try {
      banco = JSON.parse(texto);
    } catch {
      throw new Error(
        `O arquivo "${arquivo.name}" contém JSON inválido. ` +
        'Verifique o conteúdo antes de utilizá-lo.'
      );
    }

    if (
      banco === null ||
      typeof banco !== 'object' ||
      Array.isArray(banco)
    ) {
      throw new Error(
        'O arquivo JSON precisa conter um objeto válido.'
      );
    }
  } else {
    banco = dadosIniciais();
  }

  arquivoHandle = handle;

  // Adiciona coleções ausentes sem remover as existentes.
  const padrao = dadosIniciais();

  for (const [chave, valor] of Object.entries(padrao)) {
    if (!(chave in banco)) {
      banco[chave] = valor;
    }
  }

  // Garante que publicações e itens do mural tenham identificadores.
  for (const chave of ['publicacoes', 'mural']) {
    if (Array.isArray(banco[chave])) {
      banco[chave] = banco[chave].map((item, i) => ({
        id: item.id ?? `${chave}-${i + 1}`,
        ...item
      }));
    }
  }

  await salvarBanco();

  return {
    arquivo: arquivo.name,
    colecoes: Object.keys(banco).length
  };
}

export function lerColecao(nome) {
  if (!bancoConectado()) {
    throw new Error(
      'Selecione primeiro o arquivo JSON do banco de dados.'
    );
  }

  const valor = banco[nome];

  return Array.isArray(valor)
    ? clonar(valor)
    : clonar(valor ?? {});
}

export async function substituirColecao(nome, valor) {
  if (!bancoConectado()) {
    throw new Error(
      'Selecione primeiro o arquivo JSON do banco de dados.'
    );
  }

  banco[nome] = clonar(valor);

  await salvarBanco();

  return lerColecao(nome);
}

export async function inserir(nome, registro) {
  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    throw new Error(
      `A coleção "${nome}" não é uma lista.`
    );
  }

  const novo = {
    id:
      registro.id ??
      (
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(16).slice(2)}`
      ),
    ...clonar(registro)
  };

  registros.push(novo);

  await substituirColecao(nome, registros);

  return clonar(novo);
}

export async function atualizar(nome, id, alteracoes) {
  const registros = lerColecao(nome);

  if (!Array.isArray(registros)) {
    throw new Error(
      `A coleção "${nome}" não é uma lista.`
    );
  }

  const indice = registros.findIndex(
    item => String(item.id) === String(id)
  );

  if (indice < 0) {
    throw new Error(
      `Registro "${id}" não encontrado na coleção "${nome}".`
    );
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
    throw new Error(
      `A coleção "${nome}" não é uma lista.`
    );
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

async function salvarBanco() {
  // Organiza as gravações para evitar conflitos entre operações simultâneas.
  gravacaoPendente = gravacaoPendente.then(async () => {
    if (!arquivoHandle || !banco) {
      throw new Error(
        'O arquivo JSON do banco de dados não está conectado.'
      );
    }

    banco.atualizadoEm = new Date().toISOString();

    const gravador = await arquivoHandle.createWritable();

    try {
      await gravador.write(
        JSON.stringify(banco, null, 2)
      );
    } finally {
      await gravador.close();
    }
  });

  return gravacaoPendente;
}