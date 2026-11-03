// Comunicados: mural do responsável e notícias da escola (aluno)
// A publicação de comunicados (administração) é um formulário do index
import { COMUNICADOS, NOTICIAS } from '../data/comunidade.js';
import { listar } from '../componentes/modelos.js';

export function montarComunicados() {
  listar('lista-comunicados', 'tpl-comunicado', COMUNICADOS);
}

export function montarNoticias() {
  listar('lista-noticias', 'tpl-noticia', NOTICIAS);
}
