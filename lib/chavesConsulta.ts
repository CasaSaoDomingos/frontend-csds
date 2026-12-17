/**
 * Retorna chave compartilhável de SWR para serviços sem parâmetros.
 * Funciona com referências estáveis importadas de services/*.ts.
 * Consultas parametrizadas devem usar useRecurso(urlComParametros).
 */
const identificadores = new WeakMap<() => Promise<unknown>, string>();
let sequencia = 0;

export function chaveConsulta(funcao: () => Promise<unknown>): string {
  let chave = identificadores.get(funcao);
  if (!chave) {
    chave = `consulta:${++sequencia}`;
    identificadores.set(funcao, chave);
  }
  return chave;
}
