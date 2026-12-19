"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarParametros, salvarParametros } from "@/services/parametros";
import { listarOficinas } from "@/services/oficinas";
import { formatarDataHora } from "@/lib/datas";
import type { ParametrosSistema as Parametros } from "@/types/parametros";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";

/** Data da API (meia-noite UTC) no formato do campo de data. */
const paraCampo = (iso: string | null) => (iso ? iso.slice(0, 10) : "");
/** Campo de número vazio vira null (sem regra). */
const numeroOuNulo = (valor: FormDataEntryValue | null) => (String(valor ?? "").trim() === "" ? null : Number(valor));

/** Ano letivo, limite de faltas, categorias de oficina e regras de matrícula. */
export function ParametrosSistema() {
  const { dados, erro, carregando, recarregar } = useConsulta("parametros", buscarParametros);
  // Fica aqui, e não no formulário, porque o formulário é recriado depois de salvar.
  const [salvo, setSalvo] = useState(false);
  if (carregando && !dados) return <Carregando />;
  if (erro || !dados) return <MensagemErro mensagem={erro || "Não foi possível carregar os parâmetros."} />;
  // A key recria o formulário com os valores salvos depois de cada gravação.
  return (
    <Formulario
      key={dados.atualizadoEm ?? "inicial"}
      parametros={dados}
      salvo={salvo}
      aoSalvar={() => {
        setSalvo(true);
        recarregar();
      }}
      aoEditar={() => setSalvo(false)}
    />
  );
}

type FormularioProps = { parametros: Parametros; salvo: boolean; aoSalvar: () => void; aoEditar: () => void };

function Formulario({ parametros, salvo, aoSalvar, aoEditar }: FormularioProps) {
  const [categorias, setCategorias] = useState(parametros.categoriasOficina);
  const [novaCategoria, setNovaCategoria] = useState("");
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);
  // Categoria usada por alguma oficina (ativa ou não) não pode sair da lista: o botão de remover
  // fica travado com o nome da oficina, em vez de a API recusar ao salvar.
  const { dados: oficinas } = useConsulta("oficinas", listarOficinas);
  const oficinaQueUsa = (categoria: string) => oficinas?.find((oficina) => oficina.categoria === categoria)?.nome;

  function adicionarCategoria() {
    const nome = novaCategoria.trim().replace(/\s+/g, " ");
    if (!nome) return;
    if (nome.length < 2) {
      setFalha("A categoria precisa ter pelo menos 2 caracteres.");
      return;
    }
    if (categorias.length >= 30) {
      setFalha("Cadastre no máximo 30 categorias de oficina.");
      return;
    }
    if (categorias.some((c) => c.toLowerCase() === nome.toLowerCase())) {
      setFalha(`A categoria "${nome}" já está na lista.`);
      return;
    }
    setFalha("");
    setCategorias([...categorias, nome]);
    setNovaCategoria("");
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const inicio = String(form.get("inicio") ?? "");
    const fim = String(form.get("fim") ?? "");
    const idadeMinima = numeroOuNulo(form.get("idadeMinima"));
    const idadeMaxima = numeroOuNulo(form.get("idadeMaxima"));
    // As mesmas regras da API, conferidas aqui para avisar sem mandar o pedido.
    if (inicio && fim && inicio >= fim) {
      setFalha("O início do ano letivo deve ser antes do fim.");
      return;
    }
    if (idadeMinima !== null && idadeMaxima !== null && idadeMinima > idadeMaxima) {
      setFalha("A idade mínima deve ser menor ou igual à idade máxima.");
      return;
    }
    setOcupado(true);
    setFalha("");
    try {
      await salvarParametros({
        anoLetivo: {
          inicio: inicio || null,
          fim: fim || null,
        },
        limiteFaltas: Number(form.get("limiteFaltas")),
        categoriasOficina: categorias,
        regrasMatricula: {
          idadeMinima,
          idadeMaxima,
          maxOficinasPorCrianca: numeroOuNulo(form.get("maxOficinas")),
        },
      });
      aoSalvar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível salvar os parâmetros.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Cartao titulo="Parâmetros do sistema">
      <form onSubmit={salvar} onChange={aoEditar} className="grid gap-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-corpo font-bold text-texto">Ano letivo</legend>
          <Input label="Início" name="inicio" type="date" defaultValue={paraCampo(parametros.anoLetivo.inicio)} />
          <Input label="Fim" name="fim" type="date" defaultValue={paraCampo(parametros.anoLetivo.fim)} />
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-corpo font-bold text-texto">Frequência</legend>
          <div className="max-w-xs">
            <Input
              label="Limite de faltas (%)"
              name="limiteFaltas"
              type="number"
              min={0}
              max={100}
              defaultValue={parametros.limiteFaltas}
              required
            />
          </div>
          <p className="text-corpo-sm text-texto-secundario">
            Hoje o alerta de frequência baixa aparece abaixo de {parametros.limitePresenca}% de presença.
          </p>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-2 text-corpo font-bold text-texto">Categorias de oficina</legend>
          {categorias.length ? (
            <ul className="flex flex-wrap gap-2">
              {categorias.map((categoria) => {
                const emUso = oficinaQueUsa(categoria);
                return (
                  <li key={categoria} className="flex items-center gap-1 rounded-botao-sm bg-fundo px-3 py-1 text-corpo-sm text-texto">
                    {categoria}
                    {emUso ? (
                      <span className="text-texto-secundario" title={`Em uso pela oficina ${emUso}`}>
                        · em uso
                      </span>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Remover a categoria ${categoria}`}
                        className="rounded-botao-sm p-0.5 text-texto-secundario hover:text-perigo"
                        onClick={() => setCategorias(categorias.filter((c) => c !== categoria))}
                      >
                        <X size={16} aria-hidden />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-corpo-sm text-texto-secundario">Nenhuma categoria: a oficina fica sem categoria.</p>
          )}
          <div className="flex max-w-md items-end gap-2">
            <div className="flex-1">
              <Input
                label="Nova categoria"
                value={novaCategoria}
                maxLength={60}
                onChange={(e) => setNovaCategoria(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    adicionarCategoria();
                  }
                }}
              />
            </div>
            <Botao variante="contorno" onClick={adicionarCategoria}>
              Adicionar
            </Botao>
          </div>
          <p className="text-corpo-sm text-texto-secundario">
            Categoria marcada como &quot;em uso&quot; tem oficina usando: troque a categoria da oficina antes de removê-la.
          </p>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-2 text-corpo font-bold text-texto">Regras de matrícula (deixe vazio para não limitar)</legend>
          <Input label="Idade mínima" name="idadeMinima" type="number" min={0} max={25} defaultValue={parametros.regrasMatricula.idadeMinima ?? ""} />
          <Input label="Idade máxima" name="idadeMaxima" type="number" min={0} max={25} defaultValue={parametros.regrasMatricula.idadeMaxima ?? ""} />
          <Input
            label="Máximo de oficinas por criança"
            name="maxOficinas"
            type="number"
            min={1}
            max={20}
            defaultValue={parametros.regrasMatricula.maxOficinasPorCrianca ?? ""}
          />
        </fieldset>

        {falha && <MensagemErro mensagem={falha} />}
        {salvo && (
          <p role="status" className="text-corpo-sm font-medium text-sucesso">
            Parâmetros salvos.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-corpo-sm text-texto-secundario">
            {parametros.atualizadoEm
              ? `Última alteração em ${formatarDataHora(parametros.atualizadoEm)} por ${parametros.atualizadoPor?.nome ?? "—"}`
              : "Ainda com os valores padrão."}
          </p>
          <Botao type="submit" disabled={ocupado}>
            {ocupado ? "Salvando..." : "Salvar parâmetros"}
          </Botao>
        </div>
      </form>
    </Cartao>
  );
}
