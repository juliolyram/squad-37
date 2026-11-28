// Feed, publicações, comentários, curtidas, turmas e mural.
import { PERFIS } from '../data/perfis.js';
import { TURMAS, SUGESTAO, ANIVERSARIANTES } from '../data/comunidade.js';
import { irPara } from '../App.js';
import { pegar, pegarTodos } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { listarPosts, atualizarComentariosPost, mostrarBotaoSalvar } from '../componentes/post.js';
import { alternarSalvo } from './salvos.js';
import { registrarComentario, sinalizarEdicao, excluirComentario } from './comentarios.js';
import { lerColecao, inserir, substituirColecao, atualizar, excluir } from '../services/banco.js';
import { sucesso, erro, atencao, confirmar, editarTexto } from '../utils/feedback.js';

const usuario = PERFIS.aluno.usuario;
const ID_USUARIO_ATUAL = 'aluno-lucas-mendes';
const TAMANHO_MAXIMO_IMAGEM = 1.5 * 1024 * 1024;
let turmaAtualId = null;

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
  destino.replaceChildren();
  TURMAS.forEach(turma => {
    const label = document.createElement('label');
    label.className = 'opcao-turma-post';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'turmas-post';
    input.value = turma.sigla;
    const texto = document.createElement('span');
    texto.textContent = turma.nome;
    label.append(input, texto);
    destino.appendChild(label);
  });
}

function turmasSelecionadas() {
  return Array.from(pegarTodos('input[name="turmas-post"]:checked'), input => input.value);
}

function limparFormularioPost() {
  const campo = pegar('novo-post-texto');
  const arquivo = pegar('novo-post-imagem');
  if (campo) campo.value = '';
  if (arquivo) arquivo.value = '';
  pegarTodos('input[name="turmas-post"]').forEach(input => { input.checked = false; });
  const nome = pegar('nome-imagem-selecionada');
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

function renderizarColecao(colecao) {
  const posts = lerColecao(colecao);
  listarPosts(colecao === 'mural' ? 'posts-mural' : 'posts-feed', posts);
  avisarAtividade(true);
}

function renderizarMuralDaTurma(turmaId) {
  turmaAtualId = turmaId;
  const postsGerais = lerColecao('mural').filter(post =>
    !Array.isArray(post.turmaIds) || post.turmaIds.length === 0 || post.turmaIds.includes(turmaId)
  ).map(post => ({ ...post, _colecaoOrigem: 'mural' }));
  const publicacoesDaTurma = lerColecao('publicacoes').filter(post =>
    Array.isArray(post.turmaIds) && post.turmaIds.includes(turmaId)
  ).map(post => ({ ...post, _colecaoOrigem: 'publicacoes' }));
  const todos = [...publicacoesDaTurma, ...postsGerais];
  todos.sort((a, b) => (Date.parse(b.criadoEm || '') || 0) - (Date.parse(a.criadoEm || '') || 0));
  listarPosts('posts-mural', todos);
}

export function montarFeed() {
  montarSeletorTurmas();
  const atalhos = TURMAS.map((turma, indice) => ({
    indice, azul: indice % 2 === 0 ? 'azul' : '', sigla: turma.sigla, nome: turma.nome
  }));
  listar('lista-atalhos', 'tpl-atalho-turma', atalhos);
  listarPosts('posts-feed', lerColecao('publicacoes'));

  const tarefas = lerColecao('tarefas').slice(0, 2).map(tarefa => ({
    titulo: tarefa.titulo, detalhe: 'entrega ' + (tarefa.entrega || '')
  }));
  listar('widget-entregar', 'tpl-mini', tarefas);

  const eventos = lerColecao('eventos').map(evento => ({
    icone: '', titulo: evento.titulo,
    detalhe: `${evento.dia || ''} ${evento.mes || ''}`.trim()
  }));
  listar('widget-eventos', 'tpl-mini', eventos);
  listar('widget-sugestao', 'tpl-mini', [SUGESTAO]);
  listar('widget-aniversariantes', 'tpl-mini', ANIVERSARIANTES.map(pessoa => ({
    icone: '', titulo: pessoa.titulo, detalhe: pessoa.detalhe
  })));
}

export function montarTurmas() {
  listar('lista-turmas', 'tpl-cartao-turma', TURMAS.map((turma, indice) => ({
    indice, icone: turma.icone, nome: turma.nome, membros: turma.membros + ' membros'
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
  escolherFoto() {
    pegar('novo-post-imagem')?.click();
  },

  selecionarFoto(input) {
    const arquivo = input.files?.[0];
    const nome = pegar('nome-imagem-selecionada');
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

  async publicar() {
    const campo = pegar('novo-post-texto');
    const texto = campo?.value.trim() || '';
    const arquivo = pegar('novo-post-imagem')?.files?.[0] || null;
    const turmaIds = turmasSelecionadas();
    if (!texto && !arquivo) {
      campo?.focus();
      atencao('Escreva uma mensagem ou selecione uma imagem antes de publicar.');
      return;
    }

    try {
      const anexo = arquivo ? await lerImagemComoDataURL(arquivo) : '';
      const nomesTurmas = turmaIds.map(sigla => TURMAS.find(turma => turma.sigla === sigla)?.nome).filter(Boolean);
      const registro = {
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
      };
      await inserir('publicacoes', registro);
      limparFormularioPost();
      renderizarColecao('publicacoes');
      sucesso('Publicação salva. Ela continuará no feed após atualizar a página.');
    } catch (erroOriginal) {
      erro('Não foi possível salvar a publicação: ' + erroOriginal.message);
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
      renderizarColecao(contexto.colecao);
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
      renderizarColecao(contexto.colecao);
      sucesso('Publicação excluída.');
    } catch (erroOriginal) {
      erro('Não foi possível excluir: ' + erroOriginal.message);
    }
  },

  'abrir-turma'(elemento) {
    const turma = TURMAS[Number(elemento.dataset.indice)];
    if (!turma) return;
    pegar('mural-icone').textContent = turma.icone;
    pegar('mural-nome').textContent = turma.nome;
    pegar('mural-meta').textContent = turma.membros + ' membros · mural da turma';
    renderizarMuralDaTurma(turma.sigla);
    irPara('mural');
  }
};