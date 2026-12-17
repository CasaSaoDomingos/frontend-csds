/** Contrato da resposta pública GET /publico/institucional (issue #26). */
export type Institucional = {
  sobre: { nome: string; resumo: string; paragrafos: string[] };
  pilares: { titulo: string; descricao: string }[];
  atividades: { nome: string; slug: string; descricao: string | null }[];
  estatisticasGerais: {
    criancasAtendidas: number;
    oficinasAtivas: number;
    turmasAtivas: number;
    diasDeAtividadePorSemana: number;
  };
  contato: {
    email: string | null;
    telefone: string | null;
    endereco: string | null;
    instagram: string | null;
  };
};
