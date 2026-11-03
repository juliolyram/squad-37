// comentários feito pela IA não me pergunte sobre 
// Modelos: pegam um <template> do index.html, copiam e preenchem com dados.
//
// Dentro do <template>, os elementos usam estes atributos para dizer onde cada dado entra:
//   data-txt="nome"          -> escreve dados.nome como texto do elemento
//   data-atr="atributo:nome" -> coloca dados.nome em um atributo (vários separados por vírgula)
//   data-cls="nome"          -> adiciona dados.nome como classe CSS (se existir)
//   data-sty="nome"          -> usa dados.nome como estilo (style) do elemento
//   data-if="nome"           -> apaga o elemento quando dados.nome estiver vazio
//   data-lista="nome" data-modelo="id" -> repete outro modelo para cada item de dados.nome
import { pegar } from '../utils/dom.js';

const LIGACOES = '[data-txt],[data-atr],[data-cls],[data-sty],[data-if],[data-lista]';

// Preenche um elemento e tudo o que existe dentro dele
function preencher(raiz, dados) {
  // Junta o próprio elemento com os elementos de dentro dele
  const elementos = [raiz];
  const internos = raiz.querySelectorAll(LIGACOES);
  for (const interno of internos) {
    elementos.push(interno);
  }

  for (const elemento of elementos) {
    // data-if: se não houver valor, apaga o elemento e segue para o próximo
    const chaveSe = elemento.getAttribute('data-if');
    if (chaveSe && !dados[chaveSe]) {
      elemento.remove();
      continue;
    }

    const chaveTexto = elemento.getAttribute('data-txt');
    if (chaveTexto) {
      let texto = dados[chaveTexto];
      if (texto === undefined || texto === null) {
        texto = '';
      }
      elemento.textContent = texto;
    }

    // data-atr: coloca atributos (ex.: "data-indice:indice,title:nome")
    const pares = elemento.getAttribute('data-atr');
    if (pares) {
      for (const par of pares.split(',')) {
        const partes = par.split(':');
        const nomeAtributo = partes[0];
        const valor = dados[partes[1]];
        if (valor !== undefined && valor !== null) {
          elemento.setAttribute(nomeAtributo, valor);
        }
      }
    }

    const chaveClasse = elemento.getAttribute('data-cls');
    if (chaveClasse && dados[chaveClasse]) {
      for (const classe of String(dados[chaveClasse]).split(' ')) {
        elemento.classList.add(classe);
      }
    }

    const chaveEstilo = elemento.getAttribute('data-sty');
    if (chaveEstilo && dados[chaveEstilo]) {
      elemento.style.cssText = dados[chaveEstilo];
    }

    const chaveLista = elemento.getAttribute('data-lista');
    if (chaveLista) {
      listar(elemento, elemento.getAttribute('data-modelo'), dados[chaveLista]);
    }
  }
}

// Cria UM elemento a partir de um <template> e dos dados
export function modelo(idModelo, dados) {
  const template = pegar(idModelo);
  const copia = template.content.firstElementChild.cloneNode(true);
  preencher(copia, dados);
  return copia;
}

// Esvazia o "destino" (um id ou um elemento) e cria um item para cada dado da lista
export function listar(destino, idModelo, itens) {
  let elemento = destino;
  if (typeof destino === 'string') {
    elemento = pegar(destino);
  }
  elemento.innerHTML = '';
  for (const item of itens) {
    elemento.appendChild(modelo(idModelo, item));
  }
}
