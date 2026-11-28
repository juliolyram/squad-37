// Renderização das publicações e dos comentários.
import { listar } from './modelos.js';
import { lerColecao } from '../services/banco.js';
import { comentariosVisiveis } from '../features/comentarios.js';
import { estaSalvo } from '../features/salvos.js';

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

export function obterCurtidas(post) {
  const curtidas = lerColecao('curtidas');
  const votos = Array.isArray(curtidas?.[post.id]) ? curtidas[post.id] : [];
  return (Number(post.curtidas) || 0) + votos.filter(voto => voto.valor === 1).length;
}

export function dadosPost(post) {
  const autor = post.autor || {};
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
