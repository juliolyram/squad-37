// Guarda o perfil do usuário logado no navegador (localStorage),

const CHAVE_SESSAO = 'cepi_session';

export function lerSessao() {
  try {
    return localStorage.getItem(CHAVE_SESSAO);
  } catch (erro) {
    return null;
  }
}

export function salvarSessao(perfil) {
  try {
    localStorage.setItem(CHAVE_SESSAO, perfil);
  } catch (erro) {
  }
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE_SESSAO);
  } catch (erro) {
    // nada a fazer
  }
}
