export type DiaSemanaItem = {
  valor: number;
  nome: string;
  curto: string;
};

export const DIAS_SEMANA: DiaSemanaItem[] = [
  { valor: 0, nome: "Domingo", curto: "Dom" },
  { valor: 1, nome: "Segunda-feira", curto: "Seg" },
  { valor: 2, nome: "Terça-feira", curto: "Ter" },
  { valor: 3, nome: "Quarta-feira", curto: "Qua" },
  { valor: 4, nome: "Quinta-feira", curto: "Qui" },
  { valor: 5, nome: "Sexta-feira", curto: "Sex" },
  { valor: 6, nome: "Sábado", curto: "Sáb" },
];

export function nomeDiaSemana(dia: number): string {
  return DIAS_SEMANA.find((item) => item.valor === dia)?.nome ?? `Dia ${dia}`;
}
