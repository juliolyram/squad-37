// comentários feito pela IA não me pergunte sobre 
// Prepara os dados de uma publicação para o modelo #tpl-post (feed, mural e perfil)
import { listar } from './modelos.js';

// Transforma uma publicação (como está em data/) nos dados que o modelo espera
export function dadosPost(post) {
  // Cada tag vira um objeto { texto: '...' }
  const tags = [];
  for (const tag of post.tags) {
    tags.push({ texto: tag });
  }

  return {
    iniciais: post.autor.iniciais,
    autor: post.autor.nome,
    tempo: post.tempo,
    texto: post.texto,
    anexo: post.anexo,
    curtidas: post.curtidas,
    tags: tags
  };
}

export function listarPosts(destino, posts) {
  const itens = [];
  for (const post of posts) {
    itens.push(dadosPost(post));
  }
  listar(destino, 'tpl-post', itens);
}
