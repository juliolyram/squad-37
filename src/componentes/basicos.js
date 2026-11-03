// Ações usadas por vários botões e formulários

// Troca um botão (ou um grupo de botões) por um aviso como "✓ Presença Confirmada"
export function concluirAcao(alvo, texto) {
  const aviso = document.createElement('span');
  aviso.className = 'concluido';
  aviso.textContent = '✓ ' + texto;
  alvo.parentNode.replaceChild(aviso, alvo);
}

export const acoesBasicas = {
  // Botões de confirmação (presença, autorização, inscrição, solicitação, etc)
  // O texto do aviso vem do atributo data-texto do botão
  concluir: function (botao) {
    concluirAcao(botao, botao.dataset.texto);
  },

  'confirmar-formulario': function (formulario) {
    alert(formulario.dataset.mensagem);
    if (formulario.hasAttribute('data-limpar')) {
      formulario.reset();
    }
  }
};
