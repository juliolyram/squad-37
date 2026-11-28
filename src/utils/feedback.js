// Sistema de notificações e diálogos personalizados do CEPI Conecta.

function obterArea() {
  let area = document.getElementById('area-toasts');
  if (!area) {
    area = document.createElement('div');
    area.id = 'area-toasts';
    area.className = 'area-toasts';
    area.setAttribute('aria-live', 'polite');
    area.setAttribute('aria-relevant', 'additions');
    document.body.appendChild(area);
  }
  return area;
}

export function mostrarToast(mensagem, tipo = 'informacao', duracao = 3500) {
  const toast = document.createElement('div');
  toast.className = `toast toast-${tipo}`;
  toast.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');

  const icone = document.createElement('span');
  icone.className = 'toast-icone';
  icone.textContent = ({ sucesso: '✓', erro: '!', atencao: '⚠', informacao: 'i' })[tipo] || 'i';

  const texto = document.createElement('span');
  texto.className = 'toast-mensagem';
  texto.textContent = String(mensagem);

  const fechar = document.createElement('button');
  fechar.type = 'button';
  fechar.className = 'toast-fechar';
  fechar.setAttribute('aria-label', 'Fechar notificação');
  fechar.textContent = '×';
  fechar.addEventListener('click', () => toast.remove());

  toast.append(icone, texto, fechar);
  obterArea().appendChild(toast);

  if (duracao > 0) window.setTimeout(() => toast.remove(), duracao);
  return toast;
}

export const sucesso = mensagem => mostrarToast(mensagem, 'sucesso');
export const erro = mensagem => mostrarToast(mensagem, 'erro', 5000);
export const informacao = mensagem => mostrarToast(mensagem, 'informacao');
export const atencao = mensagem => mostrarToast(mensagem, 'atencao', 4500);

function criarDialogo({ titulo, mensagem, textoConfirmar, textoCancelar, perigosa = false, valor, placeholder, multiline = false }) {
  return new Promise(resolve => {
    const fundo = document.createElement('div');
    fundo.className = 'dialogo-fundo';

    const caixa = document.createElement('section');
    caixa.className = 'dialogo-caixa';
    caixa.setAttribute('role', 'dialog');
    caixa.setAttribute('aria-modal', 'true');
    const focoAnterior = document.activeElement;

    const cabecalho = document.createElement('div');
    cabecalho.className = 'dialogo-cabecalho';
    const tituloElemento = document.createElement('h2');
    tituloElemento.textContent = titulo || 'Confirmar ação';
    tituloElemento.id = 'dialogo-titulo-' + Date.now();
    caixa.setAttribute('aria-labelledby', tituloElemento.id);
    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.className = 'dialogo-fechar';
    fechar.textContent = '×';
    fechar.setAttribute('aria-label', 'Fechar');
    cabecalho.append(tituloElemento, fechar);

    const corpo = document.createElement('div');
    corpo.className = 'dialogo-corpo';
    if (mensagem) {
      const descricao = document.createElement('p');
      descricao.textContent = mensagem;
      corpo.appendChild(descricao);
    }

    let campo = null;
    if (multiline) {
      campo = document.createElement('textarea');
      campo.rows = 5;
    } else if (valor !== undefined) {
      campo = document.createElement('input');
      campo.type = 'text';
    }
    if (campo) {
      campo.className = 'dialogo-campo';
      campo.value = valor ?? '';
      campo.placeholder = placeholder || '';
      campo.maxLength = 5000;
      corpo.appendChild(campo);
    }

    const rodape = document.createElement('div');
    rodape.className = 'dialogo-acoes';
    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'botao secundario';
    cancelar.textContent = textoCancelar || 'Cancelar';
    const confirmarBotao = document.createElement('button');
    confirmarBotao.type = 'button';
    confirmarBotao.className = perigosa ? 'botao botao-perigo' : 'botao principal';
    confirmarBotao.textContent = textoConfirmar || 'Confirmar';
    rodape.append(cancelar, confirmarBotao);

    caixa.append(cabecalho, corpo, rodape);
    fundo.appendChild(caixa);
    document.body.appendChild(fundo);

    let finalizado = false;
    const finalizar = resultado => {
      if (finalizado) return;
      finalizado = true;
      document.removeEventListener('keydown', teclaEsc);
      fundo.remove();
      if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus();
      resolve(resultado);
    };
    const teclaEsc = evento => {
      if (evento.key === 'Escape') finalizar(null);
      // Mantém o foco dentro do diálogo enquanto ele está aberto.
      if (evento.key === 'Tab') {
        const itens = Array.from(caixa.querySelectorAll('button, input, textarea, select')).filter(el => !el.disabled);
        const primeiro = itens[0];
        const ultimo = itens[itens.length - 1];
        if (evento.shiftKey && document.activeElement === primeiro) { evento.preventDefault(); ultimo.focus(); }
        else if (!evento.shiftKey && document.activeElement === ultimo) { evento.preventDefault(); primeiro.focus(); }
        else if (!caixa.contains(document.activeElement)) { evento.preventDefault(); primeiro.focus(); }
      }
      if (evento.key === 'Enter' && !multiline && campo && document.activeElement === campo) {
        evento.preventDefault();
        confirmarBotao.click();
      }
    };

    cancelar.addEventListener('click', () => finalizar(null));
    fechar.addEventListener('click', () => finalizar(null));
    fundo.addEventListener('click', evento => {
      if (evento.target === fundo) finalizar(null);
    });
    confirmarBotao.addEventListener('click', () => {
      if (campo && !campo.value.trim()) {
        campo.focus();
        campo.classList.add('campo-invalido');
        return;
      }
      finalizar(campo ? campo.value.trim() : true);
    });
    document.addEventListener('keydown', teclaEsc);
    (campo || confirmarBotao).focus();
  });
}

export async function confirmar(opcoes = {}) {
  if (typeof opcoes === 'string') opcoes = { mensagem: opcoes };
  return (await criarDialogo({
    titulo: opcoes.titulo || 'Confirmar ação',
    mensagem: opcoes.mensagem || 'Deseja continuar?',
    textoConfirmar: opcoes.textoConfirmar || 'Confirmar',
    textoCancelar: opcoes.textoCancelar || 'Cancelar',
    perigosa: Boolean(opcoes.perigosa)
  })) === true;
}

export function editarTexto(opcoes = {}) {
  return criarDialogo({
    titulo: opcoes.titulo || 'Editar texto',
    mensagem: opcoes.mensagem || '',
    textoConfirmar: opcoes.textoConfirmar || 'Salvar alterações',
    textoCancelar: opcoes.textoCancelar || 'Cancelar',
    valor: opcoes.valor || '',
    placeholder: opcoes.placeholder || 'Digite o texto...',
    multiline: true
  });
}

export async function executarComFeedback(funcao, mensagemSucesso) {
  try {
    const resultado = await funcao();
    if (mensagemSucesso) sucesso(mensagemSucesso);
    return resultado;
  } catch (erroOriginal) {
    erro(erroOriginal.message || 'Não foi possível concluir a operação.');
    throw erroOriginal;
  }
}