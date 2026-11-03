// App.js controla as telas e o estado da aplicação:
// perfil escolhido, navegação entre telas e os eventos (cliques, envios...).
import { PERFIS } from './data/perfis.js';
import { lerSessao, salvarSessao, limparSessao } from './data/armazenamento.js';
import { listar } from './componentes/modelos.js';
import { pegar, pegarTodos } from './utils/dom.js';

let montadores = {};        // para cada perfil, as funções que preenchem as telas com dados

// ---------- Navegação ----------

// Mostra uma tela (aba) e destaca o botão do menu que leva a ela
export function irPara(aba) {
  // Mostra só a seção "aba-xxx" e esconde as outras
  const secoes = pegarTodos('.conteudo-aba');
  for (const secao of secoes) {
    if (secao.id === 'aba-' + aba) {
      secao.classList.add('ativo');
    } else {
      secao.classList.remove('ativo');
    }
  }

  const botoes = pegarTodos('.link-menu');
  for (const botao of botoes) {
    if (botao.dataset.aba === aba) {
      botao.classList.add('ativo');
    } else {
      botao.classList.remove('ativo');
    }
  }

  // No celular, fecha o menu e volta para o topo da página
  // terminar de adicionar a responsividade
  pegar('menu-lateral').classList.remove('aberto');
  window.scrollTo(0, 0);
}

// ---------- Montagem da interface ----------

// Remove do HTML tudo o que não pertence ao perfil logado
function removerElementosDeOutrosPerfis(chave) {
  const elementos = pegarTodos('[data-perfis]');
  for (const elemento of elementos) {
    const perfisPermitidos = elemento.dataset.perfis.split(' ');
    if (!perfisPermitidos.includes(chave)) {
      elemento.remove();
    }
  }
}

// Abre a aplicação para o perfil escolhido
function abrirApp(chave) {
  const perfil = PERFIS[chave];

  removerElementosDeOutrosPerfis(chave);

  // Sem coluna da direita (aluno), o layout fica com 2 colunas
  if (pegar('lateral-direita') === null) {
    pegar('estrutura').classList.add('duas-colunas');
  }

  pegar('modulo').textContent = perfil.modulo;
  pegar('busca-global').placeholder = perfil.busca;
  pegar('usuario-iniciais').textContent = perfil.usuario.iniciais;
  pegar('usuario-nome').textContent = perfil.usuario.nome;
  pegar('usuario-subtitulo').textContent = perfil.usuario.subtitulo;
  if (perfil.usuario.estatisticas) {
    listar('usuario-estatisticas', 'tpl-estatistica', perfil.usuario.estatisticas);
  }

  // Cada "montar" preenche uma tela com os dados
  for (const montar of montadores[chave]) {
    montar(chave);
  }

  pegar('login').classList.add('oculto');
  pegar('app').classList.remove('oculto');
  irPara(perfil.inicial);
}

// ---------- Ações da aplicação (perfil, sessão, menu) ----------

const acoesApp = {
  // Botões do menu e atalhos: vão para a aba indicada em data-aba
  'ir-para': function (elemento) {
    irPara(elemento.dataset.aba);
  },

  'alternar-menu': function () {
    pegar('menu-lateral').classList.toggle('aberto');
  },

  'escolher-perfil': function (elemento) {
    const chave = elemento.dataset.perfil;
    salvarSessao(chave);
    abrirApp(chave);
  },

  // Sai da conta: apaga a sessão e recarrega a página 
  sair: function () {
    limparSessao();
    location.reload();
  }
};

// Faz o navegador "escutar" um tipo de evento na página inteira.
// Quando o elemento clicado (ou algum pai dele) tem o atributo data-xxx,
// a ação com aquele nome é executada.
function escutarEvento(tipoEvento, atributo, acoes) {
  document.addEventListener(tipoEvento, function (evento) {
    const elemento = evento.target.closest('[data-' + atributo + ']');
    if (elemento === null) {
      return;
    }

    const nomeAcao = elemento.getAttribute('data-' + atributo);
    const acao = acoes[nomeAcao];
    if (acao === undefined) {
      return;
    }

    // Formulários não devem recarregar a página ao enviar
    if (tipoEvento === 'submit') {
      evento.preventDefault();
    }
    acao(elemento, evento);
  });
}

// Chamada pelo main.js para ligar tudo
export function iniciarApp(listasDeMontadores, acoes) {
  montadores = listasDeMontadores;

  const todasAsAcoes = {};
  Object.assign(todasAsAcoes, acoesApp, acoes);

  escutarEvento('click', 'acao', todasAsAcoes);     // cliques        -> data-acao
  escutarEvento('submit', 'envio', todasAsAcoes);   // envio de form  -> data-envio
  escutarEvento('input', 'entrada', todasAsAcoes);  // digitação      -> data-entrada
  escutarEvento('change', 'mudanca', todasAsAcoes); // checkbox etc.  -> data-mudanca

  // Se já havia alguém logado, entra direto
  const sessao = lerSessao();
  if (sessao !== null && PERFIS[sessao] !== undefined) {
    abrirApp(sessao);
  }
}
