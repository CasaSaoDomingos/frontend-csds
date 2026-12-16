"use client";


import { useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useConsulta } from "@/hooks/useConsulta";
import {
  buscarAluno,
  listarHistoricoAluno,
  listarMatriculasAluno,
} from "@/services/alunos";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";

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

function varianteStatusMatricula(status: string) {
  if (status === "ATIVA") return "sucesso" as const;
  if (status === "CONCLUIDA") return "info" as const;
  return "neutro" as const;
}

export default function PaginaFichaAluno() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const carregarFicha = useCallback(() => buscarAluno(id), [id]);
  const carregarHistorico = useCallback(() => listarHistoricoAluno(id), [id]);
  const carregarMatriculas = useCallback(() => listarMatriculasAluno(id), [id]);

  const {
    dados: aluno,
    erro: erroAluno,
    carregando: carregandoAluno,
  } = useConsulta(carregarFicha);
  const { dados: historico } = useConsulta(carregarHistorico);
  const { dados: matriculas } = useConsulta(carregarMatriculas);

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

  // Verifica se a API retornou dados familiares/endereço (omitidos para PROFESSOR)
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

  // Extração flexível dos dados de vulnerabilidade social (exclusivo COORDENADOR/ADMIN)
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
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-titulo-pagina text-texto">
              {aluno.nomeSocial ? `${aluno.nomeSocial} (${aluno.nome})` : aluno.nome}
            </h1>
            <Badge variante={aluno.ativo ? "sucesso" : "neutro"}>
              {aluno.ativo ? "Ativo" : "Inativo"}
            </Badge>
          </div>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            {aluno.idade} anos • Turma: {aluno.turma?.nome ?? "Sem turma"}
            {aluno.dataIngresso ? ` • Ingresso em ${formatarData(aluno.dataIngresso)}` : ""}
          </p>
        </div>

        <Botao variante="contorno" onClick={() => router.push("/alunos")}>
          Voltar para alunos
        </Botao>
      </div>

      {/* 1. Dados Pessoais */}
      <Cartao titulo="Dados pessoais">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Campo rotulo="Nome civil" valor={aluno.nome} />
          <Campo rotulo="Nome social" valor={aluno.nomeSocial} />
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
          <Campo rotulo="Nacionalidade" valor={aluno.nacionalidade} />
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

      {/* 2. Escola */}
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

      {/* 3. Família e Endereço (renderizado apenas quando autorizado pela API) */}
      {temFamiliaOuEndereco && (
        <Cartao titulo="Família e endereço">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Campo rotulo="Nome da mãe" valor={aluno.nomeMae} />
            <Campo rotulo="Escolaridade da mãe" valor={aluno.escolaridadeMae?.nome} />
            <Campo rotulo="Profissão da mãe" valor={aluno.profissaoMae} />
            <Campo rotulo="Nome do pai" valor={aluno.nomePai} />
            <Campo rotulo="Escolaridade do pai" valor={aluno.escolaridadePai?.nome} />
            <Campo rotulo="Profissão do pai" valor={aluno.profissaoPai} />
            <Campo rotulo="Responsável na ficha" valor={aluno.responsavelNome} />
            <Campo rotulo="Parentesco" valor={aluno.parentescoResponsavel} />
            <Campo rotulo="Total de pessoas na casa" valor={aluno.totalPessoasCasa} />
            <Campo rotulo="Tipo de moradia" valor={aluno.tipoMoradia?.nome} />
            {aluno.recebeBolsaFamilia !== undefined && (
              <Campo
                rotulo="Bolsa Família"
                valor={aluno.recebeBolsaFamilia ? "Sim" : "Não"}
              />
            )}
            <Campo rotulo="Telefone / Celular" valor={aluno.telefoneCelular} />
            <Campo rotulo="Rua" valor={aluno.rua} />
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
            <Campo rotulo="Irmãos / Gêmeos" valor={aluno.irmaosGemeos} />
          </dl>
        </Cartao>
      )}

      {/* 4. Índice de Vulnerabilidade Social (apenas Coordenação/Admin) */}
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

      {/* 5. Saúde e Restrições */}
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

      {/* 6. Responsáveis */}
      <Cartao titulo="Responsáveis">
        {aluno.responsaveis.length === 0 ? (
          <EstadoVazio mensagem="Nenhum responsável vinculado a este aluno." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {aluno.responsaveis.map((vinc) => (
              <div
                key={vinc.id}
                className="rounded-input border border-divisor p-4 space-y-2"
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

      {/* 7. Oficinas Matriculadas */}
      <Cartao titulo="Oficinas matriculadas">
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
                  {mat.status}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      {/* 8. Histórico do Aluno (linha do tempo) */}
      <Cartao titulo="Histórico do aluno">
        {!historico || historico.data.length === 0 ? (
          <EstadoVazio mensagem="Nenhum evento registrado no histórico deste aluno." />
        ) : (
          <ol className="relative space-y-4 border-l-2 border-divisor pl-5">
            {historico.data.map((evento) => (
              <li key={evento.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-1.5 size-2.5 rounded-full bg-primaria"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-corpo-sm font-bold text-texto">
                    {formatarData(evento.dataEvento)}
                  </span>
                  <Badge variante={evento.automatico ? "neutro" : "info"}>
                    {evento.tipo}
                  </Badge>
                  {evento.registradoPor?.nome && (
                    <span className="text-corpo-sm text-texto-secundario">
                      por {evento.registradoPor.nome}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-corpo text-texto">{evento.descricao}</p>
              </li>
            ))}
          </ol>
        )}
      </Cartao>
    </div>
  );
}