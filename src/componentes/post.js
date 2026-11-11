// Renderização das publicações e dos comentários.
import { listar } from './modelos.js';
import { lerColecao } from '../services/banco.js';

const ID_USUARIO_ATUAL = 'aluno-lucas-mendes';
const NOME_USUARIO_ATUAL = 'Lucas Mendes';

function formatarTempoRelativo(data) {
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
  return {
    id: post.id,
    iniciais: autor.iniciais || 'CE',
    autor: autor.nome || 'Usuário',
    tempo: post.criadoEm ? (formatarTempoRelativo(post.criadoEm) || post.tempo || 'Sem data informada') : (post.tempo || 'Sem data informada'),
    texto: post.texto || '',
    anexo: post.anexo || '',
    curtidas: obterCurtidas(post),
    quantidadeComentarios: comentarios.length,
    tags: (Array.isArray(post.tags) ? post.tags : []).map(tag => ({ texto: tag })),
    podeEditar: post.autorId === ID_USUARIO_ATUAL || autor.nome === NOME_USUARIO_ATUAL
  };
}

function renderizarComentarios(elementoPost, postId) {
  const comentarios = obterComentarios(postId);
  const lista = elementoPost.querySelector('.lista-comentarios');
  const contador = elementoPost.querySelector('.contador-comentarios');
  if (!lista) return;

  lista.replaceChildren();
  for (const comentario of comentarios) {
    const item = document.createElement('div');
    item.className = 'comentario';
    item.dataset.commentId = comentario.id;

    const autor = document.createElement('b');
    autor.textContent = comentario.autor || 'Usuário';
    const texto = document.createElement('span');
    texto.className = 'texto-comentario';
    texto.textContent = comentario.texto || '';
    item.append(autor, document.createTextNode(' '), texto);

    if (comentario.autorId === ID_USUARIO_ATUAL || comentario.autor === NOME_USUARIO_ATUAL) {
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
      item.appendChild(acoes);
    }

    lista.appendChild(item);
  }
  if (contador) contador.textContent = String(comentarios.length);
}

export function listarPosts(destino, posts) {
  const lista = (Array.isArray(posts) ? [...posts] : []).sort((a, b) => {
    const dataA = Date.parse(a.criadoEm || '') || 0;
    const dataB = Date.parse(b.criadoEm || '') || 0;
    return dataB - dataA;
  });
  listar(destino, 'tpl-post', lista.map(dadosPost));
  const elementoDestino = typeof destino === 'string' ? document.getElementById(destino) : destino;
  if (!elementoDestino) return;

  elementoDestino.querySelectorAll('.post').forEach((elemento, indice) => {
    const post = lista[indice];
    if (!post) return;
    elemento.dataset.postId = post.id;
    elemento.dataset.colecao = post._colecaoOrigem || (elementoDestino.id === 'posts-mural' ? 'mural' : 'publicacoes');
    renderizarComentarios(elemento, post.id);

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

export function atualizarComentariosPost(elementoPost) {
  const postId = elementoPost?.dataset.postId;
  if (postId) renderizarComentarios(elementoPost, postId);
}