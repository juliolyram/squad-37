// Funções pequenas para mexer na página (DOM)
export function pegar(id) {
  return document.getElementById(id);
}

// Procura todos os elementos que combinam com um seletor CSS. Exemplo: pegarTodos('.filtro')
export function pegarTodos(seletor) {
  return document.querySelectorAll(seletor);
}

// Mostra (visivel = true) ou esconde (visivel = false) um elemento
export function exibir(elemento, visivel) {
  if (visivel) {
    elemento.style.display = '';
  } else {
    elemento.style.display = 'none';
  }
}
