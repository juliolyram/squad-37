// Ocorrências: histórico da turma (administração)
import { OCORRENCIAS_TURMA, OCORRENCIAS_ALUNO } from '../data/atendimento.js';
import { listar } from '../componentes/modelos.js';

export function montarOcorrencias(perfil) {
  if (perfil === 'aluno') {
    listar('lista-ocorrencias-aluno', 'tpl-ocorrencia-aluno', OCORRENCIAS_ALUNO);
    return;
  }

  // A administração vê as ocorrências da turma
  const itens = [];
  for (const ocorrencia of OCORRENCIAS_TURMA) {
    let ciencia = 'Aguardando ciência';
    let varianteCiencia = 'atencao';
    if (ocorrencia.ciente) {
      ciencia = 'Ciente';
      varianteCiencia = 'sucesso';
    }

    itens.push({
      tipo: ocorrencia.tipo,
      variante: ocorrencia.variante,
      aluno: ocorrencia.aluno,
      texto: ocorrencia.texto,
      detalhe: ocorrencia.data + ' · ' + ocorrencia.autor,
      ciencia: ciencia,
      varianteCiencia: varianteCiencia
    });
  }
  listar('lista-ocorrencias-turma', 'tpl-ocorrencia-turma', itens);
}
