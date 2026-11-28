
// Funções de cálculo e de texto usadas em várias telas

// Calcula a média de uma lista de números. Exemplo: media([8, 6]) devolve 7
export function media(valores) {
  let soma = 0;
  for (const valor of valores) {
    soma = soma + valor;
  }
  return soma / valores.length;
}

// Mostra a nota com uma casa decimal
export function formatarNota(nota) {
  return nota.toFixed(1);
}

// Monta o texto de um pedido da secretaria.
// Exemplo: "Renata Mendes · aluno Lucas Mendes · pedido em 25/09"
export function descreverPedido(pedido, comData) {
  let texto = pedido.responsavel + ' · aluno ' + pedido.aluno;
  if (comData) {
    texto = texto + ' · pedido em ' + pedido.data;
  }
  return texto;
}

// Descobre como desenhar um mês no calendário:
// "vazios" = quantos quadradinhos vazios vêm antes do dia 1 (0 = domingo)
// "dias" = quantos dias o mês tem
export function gradeMes(ano, mes) {
  const primeiroDia = new Date(ano, mes, 1);
  const ultimoDia = new Date(ano, mes + 1, 0);
  return { vazios: primeiroDia.getDay(), dias: ultimoDia.getDate() };
}

// Coloca um zero na frente de números de um dígito. Exemplo: doisDigitos(5) devolve "05"
function doisDigitos(numero) {
  if (numero < 10) {
    return '0' + numero;
  }
  return String(numero);
}

// Transforma uma data guardada (texto ISO) em "26/11/2026 às 14:32"
export function formatarDataHora(texto) {
  const data = new Date(texto);
  if (Number.isNaN(data.getTime())) {
    return 'data não registrada';
  }
  return doisDigitos(data.getDate()) + '/' + doisDigitos(data.getMonth() + 1) + '/' + data.getFullYear() +
    ' às ' + doisDigitos(data.getHours()) + ':' + doisDigitos(data.getMinutes());
}
