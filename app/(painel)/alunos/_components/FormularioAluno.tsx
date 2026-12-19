"use client";

import { ROTAS } from "@/constants/rotas";
import { destinoDoMenu, useVoltar } from "@/hooks/useVoltar";
import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAtualizarConsultas, useConsulta } from "@/hooks/useConsulta";
import { atualizarAluno, criarAluno } from "@/services/alunos";
import { listarDominios } from "@/services/dominios";
import { listarTurmas } from "@/services/turmas";
import { formatarTelefone } from "@/lib/telefone";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { CaixaSelecao } from "@/components/ui/CaixaSelecao";
import { Cartao } from "@/components/ui/Cartao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Select } from "@/components/ui/Select";
import {
  OPCOES_COR_RACA,
  OPCOES_NACIONALIDADE,
  OPCOES_SEXO,
  OPCOES_UF,
} from "@/constants/ficha";
import type { AlunoDetalhe, FichaAlunoInput } from "@/types/aluno";

/**
 * Ficha cadastral do aluno, nos mesmos blocos da ficha em papel da Casa.
 * A criança não tem nome social: só a mãe, o pai e o responsável.
 */

const CAMPOS_TEXTO = [
  "nome", "dataNascimento", "cpf", "rg", "nacionalidade", "paisOrigem", "sexo", "corRaca",
  "municipioNascimento", "ufNascimento", "descricaoDeficiencia",
  "nomeMae", "nomeSocialMae", "escolaridadeMaeId", "profissaoMae", "localTrabalhoMae",
  "nomePai", "nomeSocialPai", "escolaridadePaiId", "profissaoPai", "localTrabalhoPai",
  "responsavelNome", "nomeSocialResponsavel", "parentescoResponsavel", "resideCom",
  "totalPessoasCasa", "tipoMoradiaId", "pessoasAutorizadasBuscar", "irmaosGemeos",
  "rua", "numero", "bairro", "cidade", "uf", "cep", "telefoneFixo", "telefoneCelular",
  "escolaOrigem", "cidadeEscola", "serie", "anoConclusao",
  "emergenciaNome", "emergenciaParentesco", "emergenciaTelefones", "convenioMedico",
  "tratamentoMedico", "providenciasTratamento", "restricaoMedicamentos",
  "medicamentoControlado", "medicamentoDosagem", "medicamentoHorario",
] as const;

const CAMPOS_SIM_NAO = [
  "recebeBolsaFamilia", "possuiDeficiencia", "zonaRural", "precisaTransporteEscolar",
  "hipertensao", "diabetes", "asma", "usoMedicamentosControlados",
  "autorizaUsoImagem", "autorizaDeslocamento",
] as const;

const CAMPOS_NUMERO = ["totalPessoasCasa", "anoConclusao"] as const;

type CampoTexto = (typeof CAMPOS_TEXTO)[number];
type CampoSimNao = (typeof CAMPOS_SIM_NAO)[number];
type Valores = Record<CampoTexto, string> & Record<CampoSimNao, boolean>;

function valoresIniciais(aluno?: AlunoDetalhe): Valores {
  const valores = {} as Valores;
  const origem = (aluno ?? {}) as Record<string, unknown>;

  for (const campo of CAMPOS_TEXTO) {
    const valor = origem[campo];
    valores[campo] = valor === null || valor === undefined ? "" : String(valor);
  }
  for (const campo of CAMPOS_SIM_NAO) {
    valores[campo] = origem[campo] === true;
  }

  // A API devolve objetos nestes campos; o formulário guarda só o id.
  valores.escolaridadeMaeId = aluno?.escolaridadeMae?.id ?? "";
  valores.escolaridadePaiId = aluno?.escolaridadePai?.id ?? "";
  valores.tipoMoradiaId = aluno?.tipoMoradia?.id ?? "";
  valores.dataNascimento = aluno?.dataNascimento?.slice(0, 10) ?? "";
  valores.telefoneFixo = formatarTelefone(valores.telefoneFixo) ?? "";
  valores.telefoneCelular = formatarTelefone(valores.telefoneCelular) ?? "";
  if (!aluno) valores.nacionalidade = "Brasileira";
  return valores;
}

function montarCorpo(valores: Valores, restricoes: string[]): FichaAlunoInput {
  const corpo: FichaAlunoInput = {};

  for (const campo of CAMPOS_TEXTO) corpo[campo] = valores[campo].trim();
  for (const campo of CAMPOS_SIM_NAO) corpo[campo] = valores[campo];
  for (const campo of CAMPOS_NUMERO) {
    const texto = valores[campo].trim();
    corpo[campo] = texto === "" ? null : Number(texto);
  }

  // Campos que só valem com a opção marcada.
  if (valores.nacionalidade !== "Estrangeira") corpo.paisOrigem = "";
  if (!valores.possuiDeficiencia) corpo.descricaoDeficiencia = "";
  if (!valores.usoMedicamentosControlados) {
    corpo.medicamentoControlado = "";
    corpo.medicamentoDosagem = "";
    corpo.medicamentoHorario = "";
  }

  corpo.restricoesAlimentares = restricoes;
  return corpo;
}

function Grade({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

function Subtitulo({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 mb-3 text-corpo font-bold text-texto first:mt-0">{children}</h3>
  );
}

type FormularioAlunoProps = {
  /** Sem aluno, o formulário cadastra; com aluno, edita a ficha dele. */
  aluno?: AlunoDetalhe;
};

export function FormularioAluno({ aluno }: FormularioAlunoProps) {
  // Cancelar e salvar voltam para onde a pessoa estava: a ficha (edição) ou a lista (cadastro).
  const { destino, veioDeOutraPagina, voltar } = useVoltar(
    aluno ? { href: `/alunos/${aluno.id}`, nome: "a ficha do aluno" } : destinoDoMenu(ROTAS.alunos),
  );
  const router = useRouter();
  const atualizarConsultas = useAtualizarConsultas();
  const editando = Boolean(aluno);

  const [valores, setValores] = useState<Valores>(() => valoresIniciais(aluno));
  const [restricoes, setRestricoes] = useState<string[]>(
    () => aluno?.restricoesAlimentares.map((r) => r.nome) ?? [],
  );
  const [outraRestricao, setOutraRestricao] = useState("");
  const [turmaId, setTurmaId] = useState("");
  const [consentimentoLgpd, setConsentimentoLgpd] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const { dados: dominios } = useConsulta("dominios", listarDominios);
  const { dados: turmas } = useConsulta("turmas", listarTurmas);

  const opcoesEscolaridade = (dominios?.escolaridades ?? []).map((e) => ({
    valor: e.id,
    rotulo: e.nome,
  }));
  const opcoesMoradia = (dominios?.tiposMoradia ?? []).map((t) => ({
    valor: t.id,
    rotulo: t.nome,
  }));
  const opcoesTurma = (turmas ?? [])
    .filter((t) => t.ativa)
    .map((t) => ({ valor: t.id, rotulo: t.nome }));
  const restricoesConhecidas = Array.from(
    new Set([...(dominios?.restricoesAlimentares ?? []).map((r) => r.nome), ...restricoes]),
  );

  /** Liga um campo de texto, select ou área de texto ao estado do formulário. */
  function campo(nome: CampoTexto) {
    return {
      name: nome,
      value: valores[nome],
      onChange: (e: { target: { value: string } }) =>
        setValores((atual) => ({ ...atual, [nome]: e.target.value })),
    };
  }

  /** Liga uma caixa de seleção (sim/não) ao estado do formulário. */
  function simNao(nome: CampoSimNao) {
    return {
      name: nome,
      checked: valores[nome],
      onChange: (e: { target: { checked: boolean } }) =>
        setValores((atual) => ({ ...atual, [nome]: e.target.checked })),
    };
  }

  function alternarRestricao(nome: string, marcada: boolean) {
    setRestricoes((atual) =>
      marcada ? [...atual, nome] : atual.filter((r) => r !== nome),
    );
  }

  function adicionarOutraRestricao() {
    const nome = outraRestricao.trim();
    if (nome && !restricoes.includes(nome)) setRestricoes((atual) => [...atual, nome]);
    setOutraRestricao("");
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setErro("");

    if (!editando && !consentimentoLgpd) {
      setErro("Confirme o consentimento LGPD dos responsáveis para cadastrar o aluno.");
      return;
    }

    const corpo = montarCorpo(valores, restricoes);
    setSalvando(true);
    try {
      const salvo =
        editando && aluno
          ? await atualizarAluno(aluno.id, corpo)
          : await criarAluno({
              ...corpo,
              turmaId: turmaId || null,
              consentimentoLgpd: true,
            });
      // A ficha e a lista de alunos já estavam em cache: descarta para mostrar o que foi salvo.
      void atualizarConsultas("aluno", "alunos");
      // Volta para a ficha sem deixar o formulário no histórico: o "Voltar" da ficha não deve
      // reabrir o formulário que acabou de ser salvo.
      const ficha = `/alunos/${salvo.id}`;
      if (veioDeOutraPagina && destino.href === ficha) {
        router.back();
      } else {
        router.replace(ficha);
      }
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar a ficha.");
      setSalvando(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <form onSubmit={aoSalvar} className="space-y-6">
      {erro && <MensagemErro mensagem={erro} />}

      <Cartao titulo="Dados da criança">
        <Grade>
          <Input label="Nome da criança *" required {...campo("nome")} />
          <Input
            label="Data de nascimento *"
            type="date"
            required
            {...campo("dataNascimento")}
          />
          <Select label="Sexo" placeholder="Selecione" opcoes={OPCOES_SEXO} {...campo("sexo")} />
          <Input label="CPF" inputMode="numeric" {...campo("cpf")} />
          <Input label="RG" {...campo("rg")} />
          <Select
            label="Cor / raça"
            placeholder="Selecione"
            opcoes={OPCOES_COR_RACA}
            {...campo("corRaca")}
          />
          <Select
            label="Nacionalidade"
            placeholder="Selecione"
            opcoes={OPCOES_NACIONALIDADE}
            {...campo("nacionalidade")}
          />
          {valores.nacionalidade === "Estrangeira" && (
            <Input label="País" {...campo("paisOrigem")} />
          )}
          <Input label="Município de nascimento" {...campo("municipioNascimento")} />
          <Select
            label="UF de nascimento"
            placeholder="Selecione"
            opcoes={OPCOES_UF}
            {...campo("ufNascimento")}
          />
          {!editando && (
            <Select
              label="Turma na Casa"
              placeholder="Definir depois"
              opcoes={opcoesTurma}
              value={turmaId}
              onChange={(e) => setTurmaId(e.target.value)}
            />
          )}
        </Grade>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <CaixaSelecao label="Recebe Bolsa Família" {...simNao("recebeBolsaFamilia")} />
          <CaixaSelecao label="Possui deficiência" {...simNao("possuiDeficiencia")} />
        </div>
        {valores.possuiDeficiencia && (
          <div className="mt-4">
            <AreaTexto label="Qual deficiência?" {...campo("descricaoDeficiencia")} />
          </div>
        )}
      </Cartao>

      <Cartao titulo="Família">
        <Subtitulo>Mãe</Subtitulo>
        <Grade>
          <Input label="Nome da mãe *" required {...campo("nomeMae")} />
          <Input
            label="Nome social da mãe (opcional)"
            {...campo("nomeSocialMae")}
          />
          <Select
            label="Escolaridade da mãe"
            placeholder="Selecione"
            opcoes={opcoesEscolaridade}
            {...campo("escolaridadeMaeId")}
          />
          <Input label="Profissão da mãe" {...campo("profissaoMae")} />
          <Input label="Local de trabalho da mãe" {...campo("localTrabalhoMae")} />
        </Grade>

        <Subtitulo>Pai</Subtitulo>
        <Grade>
          <Input label="Nome do pai" {...campo("nomePai")} />
          <Input label="Nome social do pai (opcional)" {...campo("nomeSocialPai")} />
          <Select
            label="Escolaridade do pai"
            placeholder="Selecione"
            opcoes={opcoesEscolaridade}
            {...campo("escolaridadePaiId")}
          />
          <Input label="Profissão do pai" {...campo("profissaoPai")} />
          <Input label="Local de trabalho do pai" {...campo("localTrabalhoPai")} />
        </Grade>

        <Subtitulo>Responsável pela criança</Subtitulo>
        <Grade>
          <Input label="Nome do responsável" {...campo("responsavelNome")} />
          <Input
            label="Nome social do responsável (opcional)"
            {...campo("nomeSocialResponsavel")}
          />
          <Input label="Parentesco" {...campo("parentescoResponsavel")} />
        </Grade>

        <Subtitulo>Moradia</Subtitulo>
        <Grade>
          <Input label="Reside com" {...campo("resideCom")} />
          <Input
            label="Total de pessoas na casa"
            type="number"
            min={1}
            max={30}
            {...campo("totalPessoasCasa")}
          />
          <Select
            label="Tipo de moradia"
            placeholder="Selecione"
            opcoes={opcoesMoradia}
            {...campo("tipoMoradiaId")}
          />
        </Grade>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <AreaTexto
            label="Pessoas autorizadas a buscar a criança"
            ajuda="Nome e parentesco, uma pessoa por linha."
            {...campo("pessoasAutorizadasBuscar")}
          />
          <AreaTexto
            label="Irmãos ou gêmeos"
            ajuda="Nome e se é irmão ou gêmeo, um por linha."
            {...campo("irmaosGemeos")}
          />
        </div>
      </Cartao>

      <Cartao titulo="Endereço residencial">
        <Grade>
          <Input label="Rua" {...campo("rua")} />
          <Input label="Número" {...campo("numero")} />
          <Input label="Bairro *" required {...campo("bairro")} />
          <Input label="Cidade *" required {...campo("cidade")} />
          <Select label="UF" placeholder="Selecione" opcoes={OPCOES_UF} {...campo("uf")} />
          <Input label="CEP" inputMode="numeric" {...campo("cep")} />
          <Input label="Telefone fixo" inputMode="tel" {...campo("telefoneFixo")} />
          <Input label="Celular" inputMode="tel" {...campo("telefoneCelular")} />
        </Grade>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <CaixaSelecao label="Zona rural" {...simNao("zonaRural")} />
          <CaixaSelecao
            label="Necessita de transporte escolar"
            {...simNao("precisaTransporteEscolar")}
          />
        </div>
      </Cartao>

      <Cartao titulo="Escola de origem">
        <Grade>
          <Input label="Escola" {...campo("escolaOrigem")} />
          <Input label="Cidade da escola" {...campo("cidadeEscola")} />
          <Input label="Série / ano" {...campo("serie")} />
          <Input
            label="Ano de conclusão"
            type="number"
            min={1990}
            max={2100}
            {...campo("anoConclusao")}
          />
        </Grade>
      </Cartao>

      <Cartao titulo="Histórico médico">
        <Subtitulo>Em caso de emergência, sem localizar os pais ou responsáveis</Subtitulo>
        <Grade>
          <Input label="Quem deve ser comunicado" {...campo("emergenciaNome")} />
          <Input label="Parentesco" {...campo("emergenciaParentesco")} />
          <Input
            label="Telefones (residencial, comercial e celular)"
            {...campo("emergenciaTelefones")}
          />
        </Grade>

        <Subtitulo>Saúde</Subtitulo>
        <div className="grid gap-3 sm:grid-cols-3">
          <CaixaSelecao label="Hipertensão" {...simNao("hipertensao")} />
          <CaixaSelecao label="Diabetes" {...simNao("diabetes")} />
          <CaixaSelecao label="Asma" {...simNao("asma")} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Convênio médico (qual?)"
            placeholder="Deixe vazio se não tiver"
            {...campo("convenioMedico")}
          />
          <AreaTexto
            label="Restrição a medicamento (qual?)"
            {...campo("restricaoMedicamentos")}
          />
          <AreaTexto label="Tratamento médico em andamento" {...campo("tratamentoMedico")} />
          <AreaTexto
            label="Providências que devem ser tomadas"
            {...campo("providenciasTratamento")}
          />
        </div>

        <div className="mt-4">
          <CaixaSelecao
            label="Usa medicamento controlado"
            {...simNao("usoMedicamentosControlados")}
          />
        </div>
        {valores.usoMedicamentosControlados && (
          <div className="mt-4">
            <Grade>
              <Input label="Qual medicamento?" {...campo("medicamentoControlado")} />
              <Input label="Dosagem" {...campo("medicamentoDosagem")} />
              <Input label="Horário" {...campo("medicamentoHorario")} />
            </Grade>
          </div>
        )}

        <Subtitulo>Restrições alimentares</Subtitulo>
        <div className="grid gap-3 sm:grid-cols-3">
          {restricoesConhecidas.map((nome) => (
            <CaixaSelecao
              key={nome}
              label={nome}
              checked={restricoes.includes(nome)}
              onChange={(e) => alternarRestricao(nome, e.target.checked)}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <div className="min-w-60 flex-1">
            <Input
              label="Outra restrição"
              value={outraRestricao}
              onChange={(e) => setOutraRestricao(e.target.value)}
            />
          </div>
          <Botao variante="contorno" onClick={adicionarOutraRestricao}>
            Adicionar
          </Botao>
        </div>
      </Cartao>

      <Cartao titulo="Termo de autorização">
        <p className="mb-4 text-corpo-sm text-texto-secundario">
          Marque só o que o responsável autorizou no termo assinado em papel.
        </p>
        <div className="grid gap-3">
          <CaixaSelecao
            label="Autoriza o uso da imagem da criança"
            ajuda="Na divulgação da Casa ou em uso interno, sem fins comerciais."
            {...simNao("autorizaUsoImagem")}
          />
          <CaixaSelecao
            label="Autoriza o deslocamento fora das dependências do projeto"
            ajuda="Para atividades pedagógicas e vivências em outros locais."
            {...simNao("autorizaDeslocamento")}
          />
        </div>
      </Cartao>

      {!editando && (
        <Cartao titulo="Consentimento LGPD">
          <CaixaSelecao
            label="Os responsáveis legais autorizaram o uso destes dados pela Casa *"
            ajuda="O termo assinado fica guardado com a Casa."
            checked={consentimentoLgpd}
            onChange={(e) => setConsentimentoLgpd(e.target.checked)}
          />
        </Cartao>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <Botao variante="contorno" onClick={voltar} disabled={salvando}>
          Cancelar
        </Botao>
        <Botao type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar aluno"}
        </Botao>
      </div>
    </form>
  );
}
