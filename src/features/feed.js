// Feed, publicações, comentários, curtidas, turmas e mural.
import { PERFIS } from '../data/perfis.js';
import { TURMAS, ANIVERSARIANTES } from '../data/comunidade.js';
import { pegar, pegarTodos } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { listarPosts, atualizarComentariosPost, mostrarBotaoSalvar } from '../componentes/post.js';
import { alternarSalvo } from './salvos.js';
import { registrarComentario, sinalizarEdicao, excluirComentario } from './comentarios.js';
import { lerColecao, inserir, substituirColecao, atualizar, excluir } from '../services/banco.js';
import { minhasComunidades, buscarComunidade } from '../services/comunidades.js';
import { jaDenunciou, registrarDenuncia } from '../services/denuncias.js';
import { marcarComoDenunciado } from '../componentes/post.js';
import { sucesso, erro, atencao, confirmar, editarTexto } from '../utils/feedback.js';

const usuario = PERFIS.aluno.usuario;
const ID_USUARIO_ATUAL = 'aluno-lucas-mendes';
const TAMANHO_MAXIMO_IMAGEM = 1.5 * 1024 * 1024;
let turmaAtualId = null;
let publicando = false;

function formatarDataAtual() { return new Date().toISOString(); }

// Avisa o perfil do aluno para atualizar o gráfico "Minha participação".
// Com salvos = true, a lista da aba Salvos também é refeita (salvou, editou ou excluiu um post)
function avisarAtividade(salvos = false) {
  document.dispatchEvent(new CustomEvent('cepi:atividade', { detail: { salvos } }));
}

function obterColecaoDoPost(elemento) {
  const postElemento = elemento.closest('.post');
  if (!postElemento) return null;
  const postId = postElemento.dataset.postId;
  if (!postId) return null;
  const mural = Boolean(postElemento.closest('#posts-mural'));
  const colecao = postElemento.dataset.colecao || (mural ? 'mural' : 'publicacoes');
  const post = lerColecao(colecao).find(item => String(item.id) === String(postId));
  return post ? { post, postId, colecao, elemento: postElemento } : null;
}

function obterVotos(postId) {
  const curtidas = lerColecao('curtidas');
  return Array.isArray(curtidas?.[postId]) ? curtidas[postId] : [];
}

function atualizarContadorCurtidas(botao, post) {
  const numero = botao.closest('.post')?.querySelector('[data-acao="curtir"] span');
  if (numero) numero.textContent = String((Number(post.curtidas) || 0) + obterVotos(post.id).filter(voto => voto.valor === 1).length);
}

function montarSeletorTurmas() {
  const destino = pegar('seletor-turmas-post');
  if (!destino) return;
  const marcadas = new Set(turmasSelecionadas());
  destino.replaceChildren();
  const minhas = minhasComunidades();
  TURMAS.filter(turma => minhas.includes(turma.sigla)).forEach(turma => {
    const label = document.createElement('label');
    label.className = 'opcao-turma-post';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'turmas-post';
    input.value = turma.sigla;
    input.checked = marcadas.has(turma.sigla);
    const texto = document.createElement('span');
    texto.textContent = turma.nome;
    label.append(input, texto);
    destino.appendChild(label);
  });
}

function turmasSelecionadas() {
  return Array.from(pegarTodos('input[name="turmas-post"]:checked'), input => input.value);
}

function limparFormularioPost(contexto) {
  const mural = contexto === 'mural';
  const campo = pegar(mural ? 'mural-post-texto' : 'novo-post-texto');
  const arquivo = pegar(mural ? 'mural-post-imagem' : 'novo-post-imagem');
  if (campo) campo.value = '';
  if (arquivo) arquivo.value = '';
  if (!mural) pegarTodos('input[name="turmas-post"]').forEach(input => { input.checked = false; });
  const nome = pegar(mural ? 'mural-nome-imagem' : 'nome-imagem-selecionada');
  if (nome) nome.textContent = '';
}

function lerImagemComoDataURL(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    leitor.readAsDataURL(arquivo);
  });
}

// Posts que aparecem no feed: os gerais da escola e os das comunidades
// de que o aluno participa. Entrar numa comunidade traz os posts dela na hora.
function postsDoFeed() {
  const minhas = minhasComunidades();
  return lerColecao('publicacoes').filter(post =>
    !Array.isArray(post.turmaIds) || post.turmaIds.length === 0 ||
    post.turmaIds.some(sigla => minhas.includes(sigla))
  );
}

function explicarFeedVazio() {
  const total = lerColecao('publicacoes').length;
  if (total === 0) {
    return {
      titulo: 'Ainda não há publicações',
      texto: 'Ninguém publicou nada por enquanto. Escreva algo na caixa acima para começar a conversa.'
    };
  }
  return {
    titulo: 'Nada novo nas suas comunidades',
    texto: 'O feed mostra as publicações da escola e das comunidades de que você participa, e elas ainda não têm publicações. Entre em outras comunidades para ver mais conteúdo.',
    acao: { rotulo: 'Ver comunidades', dados: { acao: 'ir-para', aba: 'turmas' } }
  };
}

function renderizarFeed() {
  listarPosts('posts-feed', postsDoFeed(), { vazio: explicarFeedVazio() });
}

export function renderizarMuralDaTurma(turmaId) {
  turmaAtualId = turmaId;
  const comunidade = buscarComunidade(turmaId);
  const mural = comunidade?.tipo === 'turma'
    ? lerColecao('mural').filter(post =>
        !Array.isArray(post.turmaIds) || post.turmaIds.length === 0 || post.turmaIds.includes(turmaId)
      ).map(post => ({ ...post, _colecaoOrigem: 'mural' }))
    : [];
  const publicacoesDaTurma = lerColecao('publicacoes').filter(post =>
    Array.isArray(post.turmaIds) && post.turmaIds.includes(turmaId)
  ).map(post => ({ ...post, _colecaoOrigem: 'publicacoes' }));

  const marcada = pegar('mural-turma-marcada');
  if (marcada) marcada.textContent = 'Publicando em: ' + (comunidade?.nome || turmaId);

  listarPosts('posts-mural', [...publicacoesDaTurma, ...mural], {
    vazio: {
      titulo: 'Este mural ainda está vazio',
      texto: 'Ninguém publicou aqui por enquanto. Use a caixa acima para ser a primeira pessoa.'
    }
  });
}

function renderizarMinhasPublicacoes() {
  if (!pegar('minhas-publicacoes')) return;
  const meus = lerColecao('publicacoes').filter(post =>
    post.autorId === ID_USUARIO_ATUAL || post.autor?.nome === usuario.nome
  );
  listarPosts('minhas-publicacoes', meus, {
    vazio: { titulo: 'Você ainda não publicou', texto: 'Suas publicações aparecem aqui.' }
  });
}

// Redesenha todas as telas que mostram publicações.
export function atualizarTelasDePosts() {
  montarSeletorTurmas();
  renderizarFeed();
  if (turmaAtualId) renderizarMuralDaTurma(turmaAtualId);
  renderizarMinhasPublicacoes();
  avisarAtividade(true);
}

export function montarFeed() {
  montarSeletorTurmas();
  renderizarFeed();

  const tarefas = lerColecao('tarefas').slice(0, 2).map(tarefa => ({
    titulo: tarefa.titulo, detalhe: 'entrega ' + (tarefa.entrega || '')
  }));
  listar('widget-entregar', 'tpl-mini', tarefas);

  const eventos = lerColecao('eventos').map(evento => ({
    titulo: evento.titulo,
    detalhe: `${evento.dia || ''} ${evento.mes || ''}`.trim()
  }));
  listar('widget-eventos', 'tpl-mini', eventos);
  listar('widget-aniversariantes', 'tpl-mini', ANIVERSARIANTES.map(pessoa => ({
    titulo: pessoa.titulo, detalhe: pessoa.detalhe
  })));
}

export function montarMural() { listarPosts('posts-mural', lerColecao('mural')); }

// Guarda um comentário (ou uma resposta, quando vem o id do comentário respondido)
async function enviarComentario(postElemento, campo, paiId) {
  const postId = postElemento?.dataset.postId;
  const texto = campo?.value.trim() || '';
  if (!postId || !texto) return;
  try {
    const emRevisao = await registrarComentario(postId, texto, paiId);
    atualizarComentariosPost(postElemento);
    campo.value = '';
    if (emRevisao) {
      atencao('Seu comentário foi enviado para a moderação. Só você o vê até ela decidir.');
    } else {
      sucesso(paiId ? 'Resposta publicada.' : 'Comentário publicado.');
    }
    avisarAtividade();
  } catch (erroOriginal) {
    erro('Não foi possível salvar o comentário: ' + erroOriginal.message);
  }
}

export const acoesFeed = {
  escolherFoto(botao) {
    pegar(botao.dataset.alvo || 'novo-post-imagem')?.click();
  },

  selecionarFoto(input) {
    const arquivo = input.files?.[0];
    const nome = pegar(input.dataset.nome || 'nome-imagem-selecionada');
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) {
      atencao('Selecione um arquivo de imagem.');
      input.value = '';
      return;
    }
    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
      atencao('A imagem deve ter no máximo 1,5 MB.');
      input.value = '';
      return;
    }
    if (nome) nome.textContent = arquivo.name;
  },

  // Serve para o feed e para a caixa do mural da turma (data-contexto).
  // O botão fica desativado durante o envio, então não dá para publicar duas vezes.
  async publicar(botao) {
    if (publicando) return;
    const contexto = botao.dataset.contexto === 'mural' ? 'mural' : 'feed';
    const campo = pegar(contexto === 'mural' ? 'mural-post-texto' : 'novo-post-texto');
    const texto = campo?.value.trim() || '';
    const arquivo = pegar(contexto === 'mural' ? 'mural-post-imagem' : 'novo-post-imagem')?.files?.[0] || null;
    const turmaIds = contexto === 'mural' ? [turmaAtualId].filter(Boolean) : turmasSelecionadas();

    if (!texto && !arquivo) {
      campo?.focus();
      atencao('Escreva uma mensagem ou selecione uma imagem antes de publicar.');
      return;
    }
    if (contexto === 'mural' && turmaIds.length === 0) {
      atencao('Abra uma turma para publicar no mural dela.');
      return;
    }

    publicando = true;
    const rotuloOriginal = botao.textContent;
    botao.disabled = true;
    botao.setAttribute('aria-busy', 'true');
    botao.textContent = 'Publicando...';

    try {
      const anexo = arquivo ? await lerImagemComoDataURL(arquivo) : '';
      const nomesTurmas = turmaIds.map(sigla => buscarComunidade(sigla)?.nome).filter(Boolean);
      await inserir('publicacoes', {
        autorId: ID_USUARIO_ATUAL,
        autor: { nome: usuario.nome, iniciais: usuario.iniciais },
        criadoEm: formatarDataAtual(),
        tempo: 'agora mesmo',
        tags: nomesTurmas.length ? nomesTurmas : ['Publicação'],
        turmaIds,
        texto,
        anexo,
        anexoNome: arquivo?.name || '',
        curtidas: 0
      });
      limparFormularioPost(contexto);
      atualizarTelasDePosts();
      sucesso('Publicação salva. Ela continuará no feed após atualizar a página.');
    } catch (erroOriginal) {
      erro('Não foi possível salvar a publicação: ' + erroOriginal.message);
    } finally {
      publicando = false;
      botao.disabled = false;
      botao.textContent = rotuloOriginal;
      botao.removeAttribute('aria-busy');
    }
  },

  async curtir(botao) {
    const contexto = obterColecaoDoPost(botao);
    if (!contexto) { atencao('Não foi possível identificar esta publicação.'); return; }
    try {
      const curtidas = lerColecao('curtidas');
      const votos = Array.isArray(curtidas[contexto.postId]) ? curtidas[contexto.postId] : [];
      const indice = votos.findIndex(voto => voto.usuarioId === ID_USUARIO_ATUAL);
      if (indice >= 0) votos.splice(indice, 1);
      else votos.push({ usuarioId: ID_USUARIO_ATUAL, valor: 1, criadoEm: formatarDataAtual() });
      curtidas[contexto.postId] = votos;
      await substituirColecao('curtidas', curtidas);
      atualizarContadorCurtidas(botao, contexto.post);
      avisarAtividade();
    } catch (erroOriginal) {
      erro('Não foi possível registrar a curtida: ' + erroOriginal.message);
    }
  },

  comentar(botao) {
    botao.closest('.post')?.querySelector('.caixa-comentarios')?.classList.toggle('oculto');
  },

  async 'enviar-comentario'(botao) {
    const postElemento = botao.closest('.post');
    const campo = postElemento?.querySelector('.entrada-comentario input');
    await enviarComentario(postElemento, campo, null);
  },

  // Botão "Responder": abre (ou fecha) o campo de resposta daquele comentário
  responder(botao) {
    const campo = botao.closest('.comentario')?.querySelector(':scope > .entrada-resposta');
    if (!campo) return;
    campo.classList.toggle('oculto');
    campo.querySelector('input')?.focus();
  },

  // Botão "Enviar" do campo de resposta: a resposta fica abaixo do comentário
  async 'enviar-resposta'(botao) {
    const comentario = botao.closest('.comentario');
    const campo = comentario?.querySelector(':scope > .entrada-resposta input');
    await enviarComentario(botao.closest('.post'), campo, comentario?.dataset.commentId);
  },

  // Botão "Salvar" de uma publicação (feed, mural, perfil e aba Salvos)
  async 'salvar-post'(botao) {
    const contexto = obterColecaoDoPost(botao);
    if (!contexto) { atencao('Não foi possível identificar esta publicação.'); return; }
    try {
      const salvo = await alternarSalvo(contexto.postId, contexto.colecao);
      // Todas as cópias do mesmo post na página mudam juntas
      pegarTodos('.post').forEach(copia => {
        const botaoCopia = copia.querySelector('[data-acao="salvar-post"]');
        if (botaoCopia && copia.dataset.postId === String(contexto.postId)) mostrarBotaoSalvar(botaoCopia, salvo);
      });
      avisarAtividade(true);
      sucesso(salvo ? 'Publicação salva.' : 'Publicação removida dos salvos.');
    } catch (erroOriginal) {
      erro('Não foi possível salvar a publicação: ' + erroOriginal.message);
    }
  },

  async 'editar-comentario'(botao) {
    const elemento = botao.closest('.comentario');
    const postElemento = botao.closest('.post');
    const comentarioId = elemento?.dataset.commentId;
    const comentario = lerColecao('comentarios').find(item => String(item.id) === String(comentarioId));
    if (!comentario || !postElemento) return;
    if (comentario.autorId !== ID_USUARIO_ATUAL && comentario.autor !== usuario.nome) {
      atencao('Você só pode editar seus próprios comentários.');
      return;
    }
    const novoTexto = await editarTexto({
      titulo: 'Editar comentário',
      mensagem: 'Faça as alterações no seu comentário.',
      valor: comentario.texto || '',
      placeholder: 'Escreva seu comentário...'
    });
    if (novoTexto === null) return;
    try {
      await atualizar('comentarios', comentarioId, { texto: novoTexto.trim(), editadoEm: formatarDataAtual() });
      const emRevisao = await sinalizarEdicao(comentarioId, novoTexto.trim());
      atualizarComentariosPost(postElemento);
      if (emRevisao) {
        atencao('Seu comentário foi enviado para a moderação. Só você o vê até ela decidir.');
      } else {
        sucesso('Comentário atualizado.');
      }
    } catch (erroOriginal) {
      erro('Não foi possível editar o comentário: ' + erroOriginal.message);
    }
  },

  async 'excluir-comentario'(botao) {
    const elemento = botao.closest('.comentario');
    const postElemento = botao.closest('.post');
    const comentarioId = elemento?.dataset.commentId;
    const comentario = lerColecao('comentarios').find(item => String(item.id) === String(comentarioId));
    if (!comentario || !postElemento) return;
    if (comentario.autorId !== ID_USUARIO_ATUAL && comentario.autor !== usuario.nome) {
      atencao('Você só pode excluir seus próprios comentários.');
      return;
    }
    if (!(await confirmar({
      titulo: 'Excluir comentário',
      mensagem: 'Tem certeza de que deseja excluir este comentário? Essa ação não poderá ser desfeita.',
      textoConfirmar: 'Excluir comentário',
      perigosa: true
    }))) return;
    try {
      await excluirComentario(comentarioId);
      atualizarComentariosPost(postElemento);
      sucesso('Comentário excluído.');
      avisarAtividade();
    } catch (erroOriginal) {
      erro('Não foi possível excluir o comentário: ' + erroOriginal.message);
    }
  },

  async 'editar-post'(botao) {
    const contexto = obterColecaoDoPost(botao);
    if (!contexto) return;
    const autorId = contexto.post.autorId;
    const nomeAutor = contexto.post.autor?.nome;
    if (autorId !== ID_USUARIO_ATUAL && nomeAutor !== usuario.nome) {
      atencao('Você só pode editar suas próprias publicações.');
      return;
    }
    const novoTexto = await editarTexto({
      titulo: 'Editar publicação',
      mensagem: 'Atualize o texto da sua publicação.',
      valor: contexto.post.texto || '',
      placeholder: 'Escreva sua publicação...'
    });
    if (novoTexto === null) return;
    try {
      await atualizar(contexto.colecao, contexto.postId, {
        texto: novoTexto.trim(), editadoEm: formatarDataAtual()
      });
      atualizarTelasDePosts();
      sucesso('Publicação atualizada.');
    } catch (erroOriginal) {
      erro('Não foi possível editar: ' + erroOriginal.message);
    }
  },

  async 'excluir-post'(botao) {
    const contexto = obterColecaoDoPost(botao);
    if (!contexto) return;
    const autorId = contexto.post.autorId;
    const nomeAutor = contexto.post.autor?.nome;
    if (autorId !== ID_USUARIO_ATUAL && nomeAutor !== usuario.nome) {
      atencao('Você só pode excluir suas próprias publicações.');
      return;
    }
    if (!(await confirmar({
      titulo: 'Excluir publicação',
      mensagem: 'Tem certeza de que deseja excluir esta publicação? Os comentários e curtidas vinculados também serão removidos.',
      textoConfirmar: 'Excluir publicação',
      perigosa: true
    }))) return;
    try {
      await excluir(contexto.colecao, contexto.postId);
      const comentarios = lerColecao('comentarios').filter(item => String(item.postId) !== String(contexto.postId));
      await substituirColecao('comentarios', comentarios);
      const curtidas = lerColecao('curtidas');
      delete curtidas[contexto.postId];
      await substituirColecao('curtidas', curtidas);
      atualizarTelasDePosts();
      sucesso('Publicação excluída.');
    } catch (erroOriginal) {
      erro('Não foi possível excluir: ' + erroOriginal.message);
    }
  },

  // Denunciar publicação ou comentário (US 6.1): cai na fila de moderação.
  async denunciar(botao) {
    const tipo = botao.dataset.tipo === 'comentario' ? 'comentario' : 'post';
    const postElemento = botao.closest('.post');
    let conteudoId;
    let texto;
    let postId;

    if (tipo === 'comentario') {
      conteudoId = botao.closest('.comentario')?.dataset.commentId;
      const comentario = lerColecao('comentarios').find(item => String(item.id) === String(conteudoId));
      texto = comentario?.texto || '';
      postId = postElemento?.dataset.postId;
      if (!comentario) { atencao('Não foi possível identificar este comentário.'); return; }
    } else {
      const contexto = obterColecaoDoPost(botao);
      if (!contexto) { atencao('Não foi possível identificar esta publicação.'); return; }
      conteudoId = contexto.postId;
      postId = contexto.postId;
      texto = contexto.post.texto || contexto.post.anexoNome || '';
      if (contexto.post.autorId === ID_USUARIO_ATUAL || contexto.post.autor?.nome === usuario.nome) {
        atencao('Você não pode denunciar o seu próprio conteúdo.');
        return;
      }
    }

    if (jaDenunciou(ID_USUARIO_ATUAL, tipo, conteudoId)) {
      marcarComoDenunciado(botao);
      atencao('Você já denunciou este conteúdo. A moderação vai analisar.');
      return;
    }

    const rotulo = tipo === 'post' ? 'publicação' : 'comentário';
    const confirmado = await confirmar({
      titulo: 'Denunciar ' + rotulo,
      mensagem: 'A denúncia será enviada para a moderação, que decide o que fazer. Você não pode denunciar o mesmo conteúdo duas vezes.',
      textoConfirmar: 'Denunciar',
      perigosa: true
    });
    if (!confirmado) { botao.focus(); return; }

    botao.disabled = true;
    try {
      const tags = Array.from(postElemento?.querySelectorAll('.tags .tag') || [], tag => tag.textContent);
      await registrarDenuncia({
        usuarioId: ID_USUARIO_ATUAL, tipo, conteudoId, texto, postId,
        local: tags.find(tag => TURMAS.some(turma => turma.nome === tag)) || 'Feed'
      });
      marcarComoDenunciado(botao);
      sucesso('Denúncia enviada à moderação. Obrigado por ajudar a cuidar da comunidade.');
    } catch (erroOriginal) {
      botao.disabled = false;
      erro(erroOriginal.message || 'Não foi possível enviar a denúncia.');
    }
  }
};
