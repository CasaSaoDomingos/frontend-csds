import { DIAS_SEMANA } from "@/constants/diasSemana";
import { formatarData } from "@/lib/datas";
import type { HorarioAula } from "@/types/calendario";

/** Uma linha da grade: a turma, os dias e o horário (ex.: "Manhã A · Seg e Qua · 08:00–09:30"). */
export type LinhaGrade = {
  chave: string;
  turma: string;
  dias: string;
  horario: string;
  /** Preenchido quando o horário ainda vai começar. */
  aPartirDe?: string;
};

// Segunda primeiro e domingo no fim, como na grade da Casa.
const ordemDoDia = (dia: number) => (dia === 0 ? 7 : dia);

function juntarDias(dias: number[]): string {
  const curtos = [...new Set(dias)]
    .sort((a, b) => ordemDoDia(a) - ordemDoDia(b))
    .map((dia) => DIAS_SEMANA.find((item) => item.valor === dia)?.curto ?? `Dia ${dia}`);
  if (curtos.length <= 1) return curtos.join("");
  return `${curtos.slice(0, -1).join(", ")} e ${curtos.at(-1)}`;
}

/**
 * Agrupa os horários do professor por oficina. Ficam de fora os que já terminaram;
 * na mesma turma e no mesmo horário, os dias da semana viram uma linha só.
 */
export function gradePorOficina(horarios: HorarioAula[], hojeIso: string): Map<string, LinhaGrade[]> {
  const grupos = new Map<string, Map<string, { linha: Omit<LinhaGrade, "dias">; dias: number[] }>>();

  for (const horario of horarios) {
    if (!horario.ativo) continue;
    if (horario.vigenteAte && horario.vigenteAte.slice(0, 10) < hojeIso) continue;

    const comecaDepois = horario.vigenteDe.slice(0, 10) > hojeIso ? horario.vigenteDe : undefined;
    const chave = [horario.turma.id, horario.horaInicio, horario.horaFim, comecaDepois ?? ""].join("|");
    const daOficina = grupos.get(horario.oficina.id) ?? new Map();
    const grupo = daOficina.get(chave) ?? {
      linha: {
        chave,
        turma: horario.turma.nome,
        horario: `${horario.horaInicio}–${horario.horaFim}`,
        aPartirDe: comecaDepois ? formatarData(comecaDepois) : undefined,
      },
      dias: [],
    };
    grupo.dias.push(horario.diaSemana);
    daOficina.set(chave, grupo);
    grupos.set(horario.oficina.id, daOficina);
  }

  const resultado = new Map<string, LinhaGrade[]>();
  for (const [oficinaId, daOficina] of grupos) {
    const primeiroDia = (dias: number[]) => Math.min(...dias.map(ordemDoDia));
    const linhas = [...daOficina.values()]
      .sort(
        (a, b) =>
          a.linha.turma.localeCompare(b.linha.turma, "pt-BR") ||
          primeiroDia(a.dias) - primeiroDia(b.dias) ||
          a.linha.horario.localeCompare(b.linha.horario),
      )
      .map(({ linha, dias }) => ({ ...linha, dias: juntarDias(dias) }));
    resultado.set(oficinaId, linhas);
  }
  return resultado;
}
