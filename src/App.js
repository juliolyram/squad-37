// App.js controla as telas e o estado da aplicação:
// perfil escolhido, navegação entre telas e os eventos (cliques, envios...).
import { PERFIS } from './data/perfis.js';
import { lerSessao, salvarSessao, limparSessao } from './data/armazenamento.js';
import { listar } from './componentes/modelos.js';
import { pegar, pegarTodos } from './utils/dom.js';

let montadores = {};        // para cada perfil, as funções que preenchem as telas com dados

// ---------- Navegação ----------

// Abre ou fecha o menu lateral no celular (botão ☰).
// Fechado, o menu vira a barra inferior; aberto, mostra todas as telas.
export function definirMenuAberto(aberto) {
  const menu = pegar('menu-lateral');
  const botao = document.querySelector('.botao-menu-mobile');
  menu.classList.toggle('aberto', aberto);
  document.body.classList.toggle('menu-aberto', aberto);
  if (botao) {
    botao.setAttribute('aria-expanded', String(aberto));
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    const icone = botao.querySelector('span');
    if (icone) icone.textContent = aberto ? '✕' : '☰';
  }
}

// Mostra uma tela (aba) e destaca o botão do menu que leva a ela.
// opcoes.foco = false: não move o foco (usado ao abrir o app).
export function irPara(aba, opcoes = {}) {
  // Mostra só a seção "aba-xxx" e esconde as outras
  const secoes = pegarTodos('.conteudo-aba');
  for (const secao of secoes) {
    if (secao.id === 'aba-' + aba) {
      secao.classList.add('ativo');
    } else {
      secao.classList.remove('ativo');
    }
  }

  let rotuloAtivo = '';
  const botoes = pegarTodos('.link-menu');
  for (const botao of botoes) {
    if (botao.dataset.aba === aba) {
      botao.classList.add('ativo');
      botao.setAttribute('aria-current', 'page');
      rotuloAtivo = (botao.querySelector('.rotulo-longo') || botao).textContent.trim();
    } else {
      botao.classList.remove('ativo');
      botao.removeAttribute('aria-current');
    }
  }

  // No celular, fecha o menu e volta para o topo da página
  definirMenuAberto(false);
  window.scrollTo(0, 0);

  // Acessibilidade: o título da página acompanha a tela e o foco vai para o
  // título dela, para leitores de tela anunciarem a mudança.
  const secaoAtiva = pegar('aba-' + aba);
  const titulo = secaoAtiva?.querySelector('h1, h2');
  const nomeDaTela = (titulo?.textContent || rotuloAtivo || '').trim();
  document.title = (nomeDaTela ? nomeDaTela + ' · ' : '') + 'CEPI Expansão';
  if (opcoes.foco !== false) {
    const alvo = titulo || pegar('conteudo');
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    alvo.focus({ preventScroll: true });
  }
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

// Liga cada <label> ao campo que vem junto dele, para leitores de tela
// anunciarem o nome do campo e o clique no texto focar o campo.
function associarRotulos() {
  let contador = 0;
  for (const grupo of pegarTodos('.grupo-formulario')) {
    const rotulo = grupo.querySelector('label');
    const campo = grupo.querySelector('input, select, textarea');
    if (!rotulo || !campo || rotulo.htmlFor) continue;
    if (!campo.id) {
      contador++;
      campo.id = 'campo-auto-' + contador;
    }
    rotulo.htmlFor = campo.id;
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

  associarRotulos();

  pegar('login').classList.add('oculto');
  pegar('app').classList.remove('oculto');
  pegar('pular-conteudo').hidden = false;
  irPara(perfil.inicial, { foco: false });
}

// ---------- Ações da aplicação (perfil, sessão, menu) ----------

const acoesApp = {
  // Botões do menu e atalhos: vão para a aba indicada em data-aba
  'ir-para': function (elemento) {
    irPara(elemento.dataset.aba);
  },

  'alternar-menu': function () {
    const abrir = !pegar('menu-lateral').classList.contains('aberto');
    definirMenuAberto(abrir);
    if (abrir) document.querySelector('#menu-lateral .link-menu')?.focus();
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

// Elementos que não são <button> mas fazem uma ação (role="button") também
// funcionam com Enter e Espaço.
document.addEventListener('keydown', function (evento) {
  if (evento.key === 'Escape' && pegar('menu-lateral')?.classList.contains('aberto')) {
    definirMenuAberto(false);
    document.querySelector('.botao-menu-mobile')?.focus();
    return;
  }
  if (evento.key !== 'Enter' && evento.key !== ' ') return;
  const elemento = evento.target;
  if (elemento.matches?.('[role="button"][data-acao]')) {
    evento.preventDefault();
    elemento.click();
  }
});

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
