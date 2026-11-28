// Renderização das publicações e dos comentários.
import { listar } from './modelos.js';
import { lerColecao } from '../services/banco.js';
import { comentariosVisiveis } from '../features/comentarios.js';
import { estaSalvo } from '../features/salvos.js';
import { jaDenunciou } from '../services/denuncias.js';

const ID_USUARIO_ATUAL = 'aluno-lucas-mendes';
const NOME_USUARIO_ATUAL = 'Lucas Mendes';

// ---------- Datas ----------

export function formatarTempoRelativo(data) {
  const instante = Date.parse(data || '');
  if (!Number.isFinite(instante)) return null;

  const diferencaSegundos = Math.max(0, Math.floor((Date.now() - instante) / 1000));
  if (diferencaSegundos < 45) return 'agora';

  const unidades = [
    ['ano', 365 * 24 * 60 * 60],
    ['mês', 30 * 24 * 60 * 60],
    ['semana', 7 * 24 * 60 * 60],
    ['dia', 24 * 60 * 60],
    ['hora', 60 * 60],
    ['minuto', 60]
  ];

  for (const [unidade, segundos] of unidades) {
    if (diferencaSegundos >= segundos) {
      const quantidade = Math.floor(diferencaSegundos / segundos);
      const plural = unidade === 'mês' ? 'meses' : `${unidade}s`;
      const nome = quantidade > 1 ? plural : unidade;
      return `há ${quantidade} ${nome}`;
    }
  }
  return 'agora';
}

function formatarDataCompleta(data) {
  const instante = Date.parse(data || '');
  if (!Number.isFinite(instante)) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long', timeStyle: 'short'
  }).format(new Date(instante));
}

// Posts antigos só têm o texto "há 2 dias". Converte esse texto em uma data
// aproximada para que a ordem cronológica funcione com eles também.
const SEGUNDOS_POR_UNIDADE = {
  minuto: 60, hora: 3600, dia: 86400, semana: 604800, mes: 2592000, ano: 31536000
};

function instanteAproximado(tempo) {
  const texto = String(tempo || '').toLowerCase();
  if (texto.includes('agora')) return Date.now();
  const achado = texto.match(/há\s+(\d+)\s+(minuto|hora|dia|semana|m[eê]s|meses|ano)/);
  if (!achado) return 0;
  const unidade = achado[2].startsWith('m') && achado[2] !== 'minuto' ? 'mes' : achado[2];
  return Date.now() - Number(achado[1]) * (SEGUNDOS_POR_UNIDADE[unidade] || 0) * 1000;
}

export function instanteDoPost(post) {
  const real = Date.parse(post.criadoEm || '');
  return Number.isFinite(real) ? real : instanteAproximado(post.tempo);
}

export function postFixado(post) {
  if (post.fixado === true) return true;
  return (Array.isArray(post.tags) ? post.tags : []).some(
    tag => String(tag).toLowerCase().includes('fixado')
  );
}

// Avisos fixados primeiro; dentro de cada grupo, os mais novos no topo.
export function ordenarPosts(posts) {
  return [...posts].sort((a, b) => {
    const fixadoA = postFixado(a) ? 1 : 0;
    const fixadoB = postFixado(b) ? 1 : 0;
    if (fixadoA !== fixadoB) return fixadoB - fixadoA;
    return instanteDoPost(b) - instanteDoPost(a);
  });
}

function atualizarTemposRelativos(raiz = document) {
  raiz.querySelectorAll('[data-tempo-criacao]').forEach(elemento => {
    const data = elemento.dataset.tempoCriacao;
    const relativo = formatarTempoRelativo(data);
    if (relativo) {
      elemento.textContent = relativo;
      elemento.title = formatarDataCompleta(data);
    }
  });
}

let atualizadorDeTempoIniciado = false;
function iniciarAtualizadorDeTempo() {
  if (atualizadorDeTempoIniciado) return;
  atualizadorDeTempoIniciado = true;
  window.setInterval(() => atualizarTemposRelativos(), 30_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) atualizarTemposRelativos();
  });
}

export function obterCurtidas(post) {
// ---------- Rótulos (I4) ----------
// Cada tipo de rótulo tem uma classe própria (cor e ícone no CSS):
// aviso, dúvida, disciplina, comunidade e "classificado pela IA".

const DISCIPLINAS = [
  'matemática', 'física', 'química', 'biologia', 'português', 'história',
  'geografia', 'inglês', 'artes', 'sociologia', 'filosofia', 'educação física'
];

export function classificarRotulo(rotulo) {
  const texto = String(rotulo || '').trim();
  const chave = texto.toLowerCase();

  if (chave.includes('classificado pela ia')) {
    return {
      texto: 'Classificado pela IA',
      classe: 'tag-ia',
      titulo: 'Este rótulo foi atribuído automaticamente pela IA, não por uma pessoa.'
    };
  }
  if (chave.startsWith('aviso')) {
    return { texto, classe: chave.includes('fixado') ? 'tag-aviso tag-fixado' : 'tag-aviso', titulo: 'Aviso oficial' };
  }
  if (chave === 'dúvida' || chave === 'duvida') {
    return { texto, classe: 'tag-duvida', titulo: 'Dúvida de aluno' };
  }
  if (DISCIPLINAS.includes(chave)) {
    return { texto, classe: 'tag-disciplina', titulo: 'Disciplina' };
  }
  return { texto, classe: 'tag-comunidade', titulo: '' };
}

// ---------- Dados do post ----------

function obterComentarios(postId) {
  const comentarios = lerColecao('comentarios');
  if (!Array.isArray(comentarios)) return [];
  return comentarios.filter(item => String(item.postId) === String(postId));
}

function obterCurtidas(post) {
  const curtidas = lerColecao('curtidas');
  const votos = Array.isArray(curtidas?.[post.id]) ? curtidas[post.id] : [];
  return (Number(post.curtidas) || 0) + votos.filter(voto => voto.valor === 1).length;
}

export function dadosPost(post) {
  const autor = post.autor || {};
  const comentarios = obterComentarios(post.id);
  const ehMeu = post.autorId === ID_USUARIO_ATUAL || autor.nome === NOME_USUARIO_ATUAL;
  return {
    id: post.id,
    iniciais: autor.iniciais || 'CE',
    autor: autor.nome || 'Usuário',
    tempo: post.criadoEm ? (formatarTempoRelativo(post.criadoEm) || post.tempo || 'Sem data informada') : (post.tempo || 'Sem data informada'),
    texto: post.texto || '',
    anexo: post.anexo || '',
    curtidas: obterCurtidas(post),
    quantidadeComentarios: comentariosVisiveis(post.id).total,
    tags: (Array.isArray(post.tags) ? post.tags : []).map(tag => ({ texto: tag })),
    podeEditar: post.autorId === ID_USUARIO_ATUAL || autor.nome === NOME_USUARIO_ATUAL
  };
}

// Botão Salvar com a cara de salvo (salvo = true) ou de não salvo
export function mostrarBotaoSalvar(botao, salvo) {
  botao.textContent = salvo ? '🔖 Salvo' : '🔖 Salvar';
  botao.classList.toggle('salvo', salvo);
  botao.setAttribute('aria-pressed', String(salvo));
}

// Botões Editar e Excluir dos comentários do próprio usuário
function criarAcoesComentario() {
  const acoes = document.createElement('span');
  acoes.className = 'acoes-comentario';

  const editar = document.createElement('button');
  editar.type = 'button';
  editar.className = 'botao pequeno';
  editar.dataset.acao = 'editar-comentario';
  editar.textContent = 'Editar';

  const excluir = document.createElement('button');
  excluir.type = 'button';
  excluir.className = 'botao pequeno contorno-vermelho';
  excluir.dataset.acao = 'excluir-comentario';
  excluir.textContent = 'Excluir';

  acoes.append(editar, excluir);
  return acoes;
}

// Um comentário (ou uma resposta, quando podeResponder é false) com tudo o que ele mostra
function criarComentario(comentario, podeResponder) {
  const item = document.createElement('div');
  item.className = podeResponder ? 'comentario' : 'comentario resposta';
  item.dataset.commentId = comentario.id;

  const linha = document.createElement('div');
  linha.className = 'linha-comentario';

  const autor = document.createElement('b');
  autor.textContent = comentario.autor || 'Usuário';
  const texto = document.createElement('span');
  texto.className = 'texto-comentario';
  texto.textContent = comentario.texto || '';
  linha.append(autor, document.createTextNode(' '), texto);

  // Comentário sinalizado pela moderação: só o autor chega aqui, com o selo
  if (comentario.emRevisao) {
    const selo = document.createElement('span');
    selo.className = 'etiqueta atencao';
    selo.textContent = 'Em revisão';
    linha.appendChild(selo);
  }

  if (comentario.autorId === ID_USUARIO_ATUAL || comentario.autor === NOME_USUARIO_ATUAL) {
    linha.appendChild(criarAcoesComentario());
  }

  if (podeResponder) {
    const responder = document.createElement('button');
    responder.type = 'button';
    responder.className = 'botao-link';
    responder.dataset.acao = 'responder';
    responder.textContent = 'Responder';
    linha.appendChild(responder);
  }

  item.appendChild(linha);

  if (comentario.emRevisao) {
    const aviso = document.createElement('small');
    aviso.className = 'meta';
    aviso.textContent = 'Só você vê este comentário até a moderação decidir.';
    item.appendChild(aviso);
  }

  if (podeResponder) {
    item.append(criarCampoResposta(), criarListaRespostas(comentario.respostas));
  }

  return item;
}

// Campo para escrever a resposta (começa escondido; o botão Responder abre)
function criarCampoResposta() {
  const campo = document.createElement('div');
  campo.className = 'entrada-resposta oculto';

  const entrada = document.createElement('input');
  entrada.type = 'text';
  entrada.placeholder = 'Escreva uma resposta...';

  const enviar = document.createElement('button');
  enviar.type = 'button';
  enviar.className = 'botao principal pequeno';
  enviar.dataset.acao = 'enviar-resposta';
  enviar.textContent = 'Enviar';

  campo.append(entrada, enviar);
  return campo;
}

function criarListaRespostas(respostas) {
  const lista = document.createElement('div');
  lista.className = 'respostas';

  for (const resposta of respostas) {
    lista.appendChild(criarComentario(resposta, false));
  }

  return lista;
    quantidadeComentarios: comentarios.length,
    tags: (Array.isArray(post.tags) ? post.tags : []).map(classificarRotulo),
    classePost: postFixado(post) ? 'post-fixado' : '',
    podeEditar: ehMeu,
    podeDenunciar: !ehMeu
  };
}

// ---------- Comentários ----------

function criarBotaoDeComentario(rotulo, acao, classes) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classes;
  botao.dataset.acao = acao;
  botao.textContent = rotulo;
  return botao;
}

function renderizarComentarios(elementoPost, postId) {
  const { lista: comentarios, total } = comentariosVisiveis(postId);
  const lista = elementoPost.querySelector('.lista-comentarios');
  const contador = elementoPost.querySelector('.contador-comentarios');
  if (!lista) return;

  lista.replaceChildren();
  for (const comentario of comentarios) {
    lista.appendChild(criarComentario(comentario, true));
  }
  if (contador) contador.textContent = String(total);
}

export function marcarComoDenunciado(botao) {
  botao.disabled = true;
  botao.textContent = 'Denunciado';
  botao.setAttribute('aria-disabled', 'true');
}

// ---------- Lista de posts ----------

function mostrarEstadoVazio(elementoDestino, vazio) {
  const aviso = document.createElement('div');
  aviso.className = 'painel estado-vazio';
  aviso.setAttribute('role', 'status');

  const titulo = document.createElement('b');
  titulo.textContent = vazio?.titulo || 'Nada por aqui ainda';
  const texto = document.createElement('p');
  texto.textContent = vazio?.texto || 'Ainda não há publicações para mostrar.';
  aviso.append(titulo, texto);

  if (vazio?.acao) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'botao principal pequeno';
    botao.textContent = vazio.acao.rotulo;
    for (const [chave, valor] of Object.entries(vazio.acao.dados)) botao.dataset[chave] = valor;
    aviso.appendChild(botao);
  }
  elementoDestino.replaceChildren(aviso);
}

// opcoes.vazio: { titulo, texto, acao: { rotulo, dados: { acao: 'ir-para', aba: 'turmas' } } }
export function listarPosts(destino, posts, opcoes = {}) {
  const lista = ordenarPosts(Array.isArray(posts) ? posts : []);
  const elementoDestino = typeof destino === 'string' ? document.getElementById(destino) : destino;
  if (!elementoDestino) return;

  if (lista.length === 0) {
    mostrarEstadoVazio(elementoDestino, opcoes.vazio);
    return;
  }

  listar(destino, 'tpl-post', lista.map(dadosPost));

  elementoDestino.querySelectorAll('.post').forEach((elemento, indice) => {
    const post = lista[indice];
    if (!post) return;
    elemento.dataset.postId = post.id;
    elemento.dataset.colecao = post._colecaoOrigem || (elementoDestino.id === 'posts-mural' ? 'mural' : 'publicacoes');
    elemento.setAttribute('role', 'article');
    elemento.setAttribute('aria-label', 'Publicação de ' + (post.autor?.nome || 'usuário'));
    elemento.tabIndex = -1;
    renderizarComentarios(elemento, post.id);

    const botaoSalvar = elemento.querySelector('[data-acao="salvar-post"]');
    if (botaoSalvar) mostrarBotaoSalvar(botaoSalvar, estaSalvo(post.id));

    const tempo = elemento.querySelector('.topo-post small');
    if (tempo && post.criadoEm) {
      tempo.dataset.tempoCriacao = post.criadoEm;
      tempo.textContent = formatarTempoRelativo(post.criadoEm) || post.tempo || 'Sem data informada';
      tempo.title = formatarDataCompleta(post.criadoEm);
    }

    const anexo = elemento.querySelector('.anexo');
    if (anexo && post.anexo) {
      if (String(post.anexo).startsWith('data:image/')) {
        const imagem = document.createElement('img');
        imagem.src = post.anexo;
        imagem.alt = post.anexoNome || 'Imagem anexada à publicação';
        imagem.className = 'imagem-post';
        anexo.replaceChildren(imagem);
      } else {
        anexo.textContent = post.anexoNome || post.anexo;
      }
    }
  });
  iniciarAtualizadorDeTempo();
}

// Atualiza os comentários do post em todas as cópias dele que estão na página
// (por exemplo no feed e na aba Salvos do perfil)
export function atualizarComentariosPost(elementoPost) {
  const postId = elementoPost?.dataset.postId;
  if (!postId) return;

  document.querySelectorAll('.post').forEach(copia => {
    if (copia.dataset.postId === postId) renderizarComentarios(copia, postId);
  });
}
