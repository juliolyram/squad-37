// src/componentes/basicos.js
// Ações compartilhadas por diferentes funcionalidades.

import {
  sucesso,
  atencao
} from '../utils/feedback.js';

// Substitui um botão por uma confirmação visual.
export function concluirAcao(alvo, texto = 'Concluído') {
  if (!alvo || !alvo.parentNode) return;

  const aviso = document.createElement('span');
  aviso.className = 'concluido';
  aviso.textContent = '✓ ' + texto;

  alvo.parentNode.replaceChild(aviso, alvo);
}

export const acoesBasicas = {
  concluir: function (botao) {
    concluirAcao(
      botao,
      botao.dataset.texto || 'Concluído'
    );
  },

  'confirmar-formulario': function (formulario) {
    const mensagem =
      formulario.dataset.mensagem || 'Solicitação registrada.';

    sucesso(mensagem);

    if (formulario.hasAttribute('data-limpar')) {
      formulario.reset();
    }
  }
};