// Perfil: publicações do aluno e dados iniciais dos formulários do responsável e da administração
import { PERFIS } from '../data/perfis.js';
import { FORMULARIOS_PERFIL } from '../data/atendimento.js';
import { POSTS_FEED, PERFIL_ALUNO } from '../data/comunidade.js';
import { pegar } from '../utils/dom.js';
import { listar } from '../componentes/modelos.js';
import { listarPosts } from '../componentes/post.js';

export function montarPerfil(perfil) {
  // Responsável e administração: só preenche os campos do formulário
  if (perfil !== 'aluno') {
    const valores = FORMULARIOS_PERFIL[perfil];
    for (const nomeDoCampo in valores) {
      const campo = document.querySelector('#aba-perfil [name="' + nomeDoCampo + '"]');
      campo.value = valores[nomeDoCampo];
    }
    return;
  }

  const usuario = PERFIS.aluno.usuario;
  pegar('perfil-iniciais').textContent = usuario.iniciais;
  pegar('perfil-nome').textContent = usuario.nome;
  pegar('perfil-subtitulo').textContent = usuario.subtitulo;
  pegar('perfil-bio').textContent = PERFIL_ALUNO.bio;
  listar('perfil-estatisticas', 'tpl-estatistica', usuario.estatisticas);

  const minhasPublicacoes = [];
  for (const post of POSTS_FEED) {
    if (post.autor.nome === usuario.nome) {
      minhasPublicacoes.push(post);
    }
  }
  listarPosts('minhas-publicacoes', minhasPublicacoes);
}
