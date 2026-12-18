"use client";

import { useCallback, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarAluno, listarMatriculasAluno, listarTransferenciasAluno } from "@/services/alunos";
import { formatarTelefone } from "@/lib/telefone";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { HistoricoAluno } from "./HistoricoAluno";
import { MatricularOficina } from "./_components/MatricularOficina";
import { TransferirTurma } from "./_components/TransferirTurma";
import { SituacaoAluno } from "./_components/SituacaoAluno";

function formatarData(valor?: string | null) {
  if (!valor) return "—";
  const parteData = valor.slice(0, 10);
  const [ano, mes, dia] = parteData.split("-");
  if (!ano || !mes || !dia) return valor;
  return `${dia}/${mes}/${ano}`;
}

function Campo({ rotulo, valor }: { rotulo: string; valor?: string | number | null }) {
  if (valor === undefined || valor === null || valor === "") return null;
  return (
    <div>
      <dt className="text-corpo-sm font-medium text-texto-secundario">{rotulo}</dt>
      <dd className="text-corpo text-texto">{valor}</dd>
    </div>
  );
}

/** "Nome (nome social)", quando a pessoa tem nome social. */
function comNomeSocial(nome?: string | null, nomeSocial?: string | null) {
  if (!nome) return nomeSocial;
  return nomeSocial ? `${nomeSocial} (${nome})` : nome;
}

function simOuNao(valor?: boolean) {
  if (valor === undefined) return undefined;
  return valor ? "Sim" : "Não";
}

const ROTULO_STATUS_MATRICULA: Record<string, string> = {
  ATIVA: "Ativa",
  PAUSADA: "Pausada",
  ENCERRADA: "Encerrada",
};

function varianteStatusMatricula(status: string) {
  if (status === "ATIVA") return "sucesso" as const;
  if (status === "CONCLUIDA") return "info" as const;
  return "neutro" as const;
}

export default function PaginaFichaAluno() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { usuario } = useSessao();
  const podeEditar = usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  const [aba, setAba] = useState<"ficha" | "historico">("ficha");

  const carregarFicha = useCallback(() => buscarAluno(id), [id]);
  const carregarMatriculas = useCallback(() => listarMatriculasAluno(id), [id]);
  const carregarTransferencias = useCallback(() => listarTransferenciasAluno(id), [id]);

  const {
    dados: aluno,
    erro: erroAluno,
    carregando: carregandoAluno,
    recarregar: recarregarAluno,
  } = useConsulta(carregarFicha);
  const { dados: transferencias, recarregar: recarregarTransferencias } =
    useConsulta(carregarTransferencias);
  const { dados: matriculas, recarregar: recarregarMatriculas } = useConsulta(carregarMatriculas);

  if (carregandoAluno) return <Carregando />;
  if (erroAluno || !aluno) {
    return (
      <div className="space-y-4">
        <MensagemErro mensagem={erroAluno || "Aluno não encontrado."} />
        <Botao variante="contorno" onClick={() => router.push("/alunos")}>
          Voltar para alunos
        </Botao>
      </div>
    );
  }

  const temFamiliaOuEndereco = Boolean(
    aluno.nomeMae ||
      aluno.nomePai ||
      aluno.responsavelNome ||
      aluno.rua ||
      aluno.bairro ||
      aluno.cidade ||
      aluno.telefoneCelular ||
      aluno.tipoMoradia,
  );

  const vuln = aluno.vulnerabilidade;
  const nivelVuln = vuln?.nivel ?? vuln?.classificacao;
  const pontosVuln = vuln?.pontuacao ?? vuln?.pontos;
  const fatoresVuln = Array.isArray(vuln?.fatores)
    ? vuln.fatores
    : Array.isArray(vuln?.criterios)
      ? vuln.criterios
      : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-titulo-pagina text-texto">
              {aluno.nome}
            </h1>
            <Badge variante={aluno.ativo ? "sucesso" : "neutro"}>
              {aluno.ativo ? "Ativo" : "Inativo"}
            </Badge>
          </div>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            {aluno.idade} anos • Turma: {aluno.turma?.nome ?? "Sem turma"}
            {aluno.dataIngresso ? ` • Ingresso em ${formatarData(aluno.dataIngresso)}` : ""}
            {!aluno.ativo && aluno.dataDesligamento
              ? ` • Desligado em ${formatarData(aluno.dataDesligamento)}`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {podeEditar && aluno.ativo && (
            <TransferirTurma
              criancaId={id}
              turmaAtualId={aluno.turma?.id ?? aluno.turmaId ?? null}
              aoTransferir={() => {
                recarregarAluno();
                recarregarTransferencias();
              }}
            />
          )}
          {podeEditar && (
            <Botao onClick={() => router.push(`/alunos/${id}/editar`)}>Editar ficha</Botao>
          )}
          {podeEditar && (
            <SituacaoAluno
              criancaId={id}
              nome={aluno.nome}
              ativo={aluno.ativo}
              aoAlterar={() => {
                recarregarAluno();
                recarregarMatriculas();
              }}
            />
          )}
          <Botao variante="contorno" onClick={() => router.push("/alunos")}>
            Voltar para alunos
          </Botao>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Seções da ficha do aluno"
        className="flex gap-2 border-b border-divisor pb-2"
      >
        <Botao
          type="button"
          role="tab"
          aria-selected={aba === "ficha"}
          variante={aba === "ficha" ? "primario" : "contorno"}
          tamanho="pequeno"
          onClick={() => setAba("ficha")}
        >
          Ficha
        </Botao>
        <Botao
          type="button"
          role="tab"
          aria-selected={aba === "historico"}
          variante={aba === "historico" ? "primario" : "contorno"}
          tamanho="pequeno"
          onClick={() => setAba("historico")}
        >
          Histórico
        </Botao>
      </div>

      {aba === "ficha" ? (
        <>
          <Cartao titulo="Dados pessoais">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Campo rotulo="Nome" valor={aluno.nome} />
              <Campo
                rotulo="Data de nascimento"
                valor={`${formatarData(aluno.dataNascimento)} (${aluno.idade} anos)`}
              />
              <Campo
                rotulo="Sexo"
                valor={
                  aluno.sexo === "M"
                    ? "Masculino"
                    : aluno.sexo === "F"
                      ? "Feminino"
                      : aluno.sexo
                }
              />
              <Campo rotulo="Cor / Raça" valor={aluno.corRaca} />
              <Campo rotulo="CPF" valor={aluno.cpf} />
              <Campo rotulo="RG" valor={aluno.rg} />
              <Campo
                rotulo="Nacionalidade"
                valor={
                  aluno.paisOrigem
                    ? `${aluno.nacionalidade ?? "Estrangeira"} (${aluno.paisOrigem})`
                    : aluno.nacionalidade
                }
              />
              <Campo
                rotulo="Naturalidade"
                valor={
                  aluno.municipioNascimento
                    ? `${aluno.municipioNascimento}${aluno.ufNascimento ? ` - ${aluno.ufNascimento}` : ""}`
                    : undefined
                }
              />
            </dl>
          </Cartao>

          <Cartao titulo="Escola">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Campo rotulo="Turma na Casa" valor={aluno.turma?.nome ?? "Sem turma"} />
              <Campo rotulo="Série escolar" valor={aluno.serie} />
              <Campo rotulo="Escola de origem" valor={aluno.escolaOrigem} />
              <Campo rotulo="Cidade da escola" valor={aluno.cidadeEscola} />
              <Campo rotulo="Ano de conclusão" valor={aluno.anoConclusao} />
              {aluno.precisaTransporteEscolar !== undefined && (
                <Campo
                  rotulo="Transporte escolar"
                  valor={aluno.precisaTransporteEscolar ? "Necessita" : "Não necessita"}
                />
              )}
            </dl>
          </Cartao>

          {temFamiliaOuEndereco && (
            <Cartao titulo="Família e endereço">
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Campo
                  rotulo="Mãe"
                  valor={comNomeSocial(aluno.nomeMae, aluno.nomeSocialMae)}
                />
                <Campo rotulo="Escolaridade da mãe" valor={aluno.escolaridadeMae?.nome} />
                <Campo rotulo="Profissão da mãe" valor={aluno.profissaoMae} />
                <Campo rotulo="Local de trabalho da mãe" valor={aluno.localTrabalhoMae} />
                <Campo
                  rotulo="Pai"
                  valor={comNomeSocial(aluno.nomePai, aluno.nomeSocialPai)}
                />
                <Campo rotulo="Escolaridade do pai" valor={aluno.escolaridadePai?.nome} />
                <Campo rotulo="Profissão do pai" valor={aluno.profissaoPai} />
                <Campo rotulo="Local de trabalho do pai" valor={aluno.localTrabalhoPai} />
                <Campo
                  rotulo="Responsável pela criança"
                  valor={comNomeSocial(aluno.responsavelNome, aluno.nomeSocialResponsavel)}
                />
                <Campo rotulo="Parentesco" valor={aluno.parentescoResponsavel} />
                <Campo rotulo="Reside com" valor={aluno.resideCom} />
                <Campo rotulo="Total de pessoas na casa" valor={aluno.totalPessoasCasa} />
                <Campo rotulo="Tipo de moradia" valor={aluno.tipoMoradia?.nome} />
                {aluno.recebeBolsaFamilia !== undefined && (
                  <Campo
                    rotulo="Bolsa Família"
                    valor={aluno.recebeBolsaFamilia ? "Sim" : "Não"}
                  />
                )}
                <Campo rotulo="Telefone fixo" valor={formatarTelefone(aluno.telefoneFixo)} />
                <Campo rotulo="Celular" valor={formatarTelefone(aluno.telefoneCelular)} />
                <Campo
                  rotulo="Endereço"
                  valor={[aluno.rua, aluno.numero && `nº ${aluno.numero}`].filter(Boolean).join(", ")}
                />
                <Campo rotulo="Bairro" valor={aluno.bairro} />
                <Campo
                  rotulo="Cidade / UF"
                  valor={
                    aluno.cidade
                      ? `${aluno.cidade}${aluno.uf ? ` - ${aluno.uf}` : ""}`
                      : undefined
                  }
                />
                <Campo rotulo="CEP" valor={aluno.cep} />
                <Campo rotulo="Zona rural" valor={simOuNao(aluno.zonaRural)} />
                <Campo rotulo="Irmãos / Gêmeos" valor={aluno.irmaosGemeos} />
              </dl>
            </Cartao>
          )}

          {vuln && (
            <Cartao titulo="Índice de vulnerabilidade social">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  {nivelVuln && (
                    <Badge variante="aviso">Classificação: {String(nivelVuln)}</Badge>
                  )}
                  {pontosVuln !== undefined && (
                    <span className="text-corpo font-bold text-texto">
                      Pontuação: {String(pontosVuln)}
                    </span>
                  )}
                </div>
                {fatoresVuln.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-corpo-sm text-texto-secundario">
                    {fatoresVuln.map((fator, idx) => (
                      <li key={idx}>{String(fator)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Cartao>
          )}

          <Cartao titulo="Emergência e autorizações">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Campo
                rotulo="Em caso de emergência, comunicar"
                valor={
                  aluno.emergenciaNome
                    ? `${aluno.emergenciaNome}${aluno.emergenciaParentesco ? ` (${aluno.emergenciaParentesco})` : ""}`
                    : "Não informado"
                }
              />
              <Campo rotulo="Telefones de emergência" valor={aluno.emergenciaTelefones} />
              <Campo rotulo="Uso de imagem" valor={aluno.autorizaUsoImagem ? "Autorizado" : "Não autorizado"} />
              <Campo
                rotulo="Deslocamento fora do projeto"
                valor={aluno.autorizaDeslocamento ? "Autorizado" : "Não autorizado"}
              />
            </dl>
          </Cartao>

          <Cartao titulo="Saúde e restrições">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {aluno.possuiDeficiencia && (
                  <Badge variante="info">Possui deficiência</Badge>
                )}
                {aluno.hipertensao && <Badge variante="aviso">Hipertensão</Badge>}
                {aluno.diabetes && <Badge variante="aviso">Diabetes</Badge>}
                {aluno.asma && <Badge variante="aviso">Asma</Badge>}
                {aluno.usoMedicamentosControlados && (
                  <Badge variante="perigo">Uso de medicamentos controlados</Badge>
                )}
                {!aluno.possuiDeficiencia &&
                  !aluno.hipertensao &&
                  !aluno.diabetes &&
                  !aluno.asma &&
                  !aluno.usoMedicamentosControlados && (
                    <span className="text-corpo-sm text-texto-secundario">
                      Nenhuma condição clínica sinalizada.
                    </span>
                  )}
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <Campo rotulo="Descrição da deficiência" valor={aluno.descricaoDeficiencia} />
                <Campo rotulo="Convênio médico" valor={aluno.convenioMedico} />
                <Campo rotulo="Tratamento médico" valor={aluno.tratamentoMedico} />
                <Campo rotulo="Providências" valor={aluno.providenciasTratamento} />
                <Campo rotulo="Medicamento controlado" valor={aluno.medicamentoControlado} />
                <Campo rotulo="Dosagem" valor={aluno.medicamentoDosagem} />
                <Campo rotulo="Horário do medicamento" valor={aluno.medicamentoHorario} />
                <Campo rotulo="Restrição de medicamentos" valor={aluno.restricaoMedicamentos} />
                <Campo
                  rotulo="Restrições alimentares"
                  valor={
                    aluno.restricoesAlimentares.length > 0
                      ? aluno.restricoesAlimentares.map((r) => r.nome).join(", ")
                      : "Nenhuma"
                  }
                />
                <Campo
                  rotulo="Pessoas autorizadas a buscar"
                  valor={aluno.pessoasAutorizadasBuscar}
                />
              </dl>
            </div>
          </Cartao>

          <Cartao titulo="Responsáveis">
            {aluno.responsaveis.length === 0 ? (
              <EstadoVazio mensagem="Nenhum responsável vinculado a este aluno." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {aluno.responsaveis.map((vinc) => (
                  <div
                    key={vinc.id}
                    className="space-y-2 rounded-input border border-divisor p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-texto">{vinc.responsavel.nome}</span>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variante="info">{vinc.parentesco}</Badge>
                        {vinc.principal && <Badge variante="sucesso">Principal</Badge>}
                        {vinc.contatoEmergencia && (
                          <Badge variante="aviso">Emergência</Badge>
                        )}
                        <Badge variante={vinc.autorizadoBuscar ? "sucesso" : "perigo"}>
                          {vinc.autorizadoBuscar ? "Pode buscar" : "Não busca"}
                        </Badge>
                      </div>
                    </div>
                    {vinc.responsavel.telefone && (
                      <p className="text-corpo-sm text-texto-secundario">
                        Telefone: {vinc.responsavel.telefone}
                      </p>
                    )}
                    {vinc.responsavel.email && (
                      <p className="text-corpo-sm text-texto-secundario">
                        E-mail: {vinc.responsavel.email}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Cartao>

          <Cartao titulo="Transferências de turma">
            {!transferencias || transferencias.length === 0 ? (
              <EstadoVazio mensagem="O aluno nunca mudou de turma." />
            ) : (
              <ul className="divide-y divide-divisor">
                {transferencias.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-bold text-texto">
                      {item.deTurma?.nome ?? "Sem turma"} → {item.paraTurma?.nome ?? "Sem turma"}
                    </p>
                    <p className="text-corpo-sm text-texto-secundario">
                      {formatarData(item.createdAt)}
                      {item.alteradoPor ? ` • por ${item.alteradoPor.nome}` : ""}
                    </p>
                    {item.motivo && <p className="mt-1 text-corpo-sm text-texto">{item.motivo}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Cartao>

          <Cartao
            titulo="Oficinas matriculadas"
            acao={
              podeEditar && aluno.ativo ? (
                <MatricularOficina
                  criancaId={id}
                  oficinasDaCrianca={(matriculas?.data ?? [])
                    .filter((mat) => mat.status !== "ENCERRADA")
                    .map((mat) => mat.oficina.id)}
                  aoMatricular={recarregarMatriculas}
                />
              ) : undefined
            }
          >
            {!matriculas || matriculas.data.length === 0 ? (
              <EstadoVazio mensagem="O aluno não está matriculado em nenhuma oficina." />
            ) : (
              <ul className="divide-y divide-divisor">
                {matriculas.data.map((mat) => (
                  <li
                    key={mat.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="font-bold text-texto">{mat.oficina.nome}</p>
                      <p className="text-corpo-sm text-texto-secundario">
                        Início: {formatarData(mat.inicioEm)}
                        {mat.encerradaEm
                          ? ` • Encerrada em: ${formatarData(mat.encerradaEm)}`
                          : ""}
                      </p>
                    </div>
                    <Badge variante={varianteStatusMatricula(mat.status)}>
                      {ROTULO_STATUS_MATRICULA[mat.status] ?? mat.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </>
      ) : (
        <HistoricoAluno criancaId={id} />
      )}
    </div>
  );
}