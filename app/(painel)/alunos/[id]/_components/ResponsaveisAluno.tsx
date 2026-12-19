"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, UserPen } from "lucide-react";
import { OPCOES_PARENTESCO, ROTULO_PARENTESCO } from "@/constants/responsaveis";
import { formatarTelefone } from "@/lib/telefone";
import {
  atualizarVinculo,
  buscarResponsaveis,
  criarResponsavel,
  desvincularResponsavel,
  vincularResponsavel,
} from "@/services/responsaveis";
import type { VinculoResponsavel } from "@/types/aluno";
import type { Parentesco, Responsavel } from "@/types/responsavel";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { CaixaSelecao } from "@/components/ui/CaixaSelecao";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { EditarDadosResponsavel } from "./EditarDadosResponsavel";

type ResponsaveisAlunoProps = {
  criancaId: string;
  vinculos: VinculoResponsavel[];
  podeEditar: boolean;
  aoAlterar: () => void;
};

type Opcoes = { principal: boolean; contatoEmergencia: boolean; autorizadoBuscar: boolean };

function rotuloParentesco(valor: string) {
  return ROTULO_PARENTESCO[valor as Parentesco] ?? valor;
}

/** Cartão "Responsáveis" da ficha: contatos da família vinculados à criança. */
export function ResponsaveisAluno({ criancaId, vinculos, podeEditar, aoAlterar }: ResponsaveisAlunoProps) {
  const [modo, setModo] = useState<"fechado" | "vincular" | "editar">("fechado");
  const [editando, setEditando] = useState<VinculoResponsavel | null>(null);
  const [removendo, setRemovendo] = useState<VinculoResponsavel | null>(null);
  const [editandoDados, setEditandoDados] = useState<VinculoResponsavel | null>(null);

  // Formulário de vínculo
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState<Responsavel[] | null>(null);
  const [escolhido, setEscolhido] = useState<Responsavel | null>(null);
  const [novo, setNovo] = useState(false);
  const [nome, setNome] = useState("");
  const [celular, setCelular] = useState("");
  const [email, setEmail] = useState("");
  const [parentesco, setParentesco] = useState("");
  const [opcoes, setOpcoes] = useState<Opcoes>({ principal: false, contatoEmergencia: false, autorizadoBuscar: true });
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function limpar() {
    setBusca("");
    setResultados(null);
    setEscolhido(null);
    setNovo(false);
    setNome("");
    setCelular("");
    setEmail("");
    setErro("");
  }

  function abrirVincular() {
    limpar();
    setParentesco("");
    setOpcoes({ principal: vinculos.length === 0, contatoEmergencia: false, autorizadoBuscar: true });
    setModo("vincular");
  }

  function abrirEditar(vinculo: VinculoResponsavel) {
    limpar();
    setEditando(vinculo);
    setParentesco(vinculo.parentesco);
    setOpcoes({
      principal: vinculo.principal,
      contatoEmergencia: vinculo.contatoEmergencia,
      autorizadoBuscar: vinculo.autorizadoBuscar,
    });
    setModo("editar");
  }

  async function pesquisar() {
    if (busca.trim().length < 2) {
      setErro("Digite pelo menos 2 letras do nome.");
      return;
    }
    setErro("");
    try {
      const resposta = await buscarResponsaveis(busca.trim());
      const jaVinculados = new Set(vinculos.map((v) => v.responsavel.id));
      setResultados(resposta.data.filter((r) => !jaVinculados.has(r.id)));
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível buscar.");
    }
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!parentesco) {
      setErro("Escolha o parentesco.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      const dados = { parentesco: parentesco as Parentesco, ...opcoes };
      if (modo === "editar" && editando) {
        await atualizarVinculo(criancaId, editando.responsavel.id, dados);
      } else {
        let responsavelId = escolhido?.id;
        if (!responsavelId) {
          if (!novo) {
            setErro("Busque e escolha um responsável, ou cadastre um novo.");
            setSalvando(false);
            return;
          }
          const criado = await criarResponsavel({
            nome: nome.trim(),
            celular,
            email: email.trim() || undefined,
          });
          responsavelId = criado.responsavel.id;
        }
        await vincularResponsavel(criancaId, responsavelId, dados);
      }
      setModo("fechado");
      aoAlterar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarRemocao() {
    if (!removendo) return;
    setSalvando(true);
    setErro("");
    try {
      await desvincularResponsavel(criancaId, removendo.responsavel.id);
      setRemovendo(null);
      aoAlterar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível desvincular.");
    } finally {
      setSalvando(false);
    }
  }

  const camposVinculo = (
    <>
      <Select
        label="Parentesco"
        placeholder="Selecione"
        opcoes={OPCOES_PARENTESCO}
        value={parentesco}
        onChange={(e) => setParentesco(e.target.value)}
        required
      />
      <div className="flex flex-col gap-2">
        <CaixaSelecao
          label="Responsável principal"
          ajuda="Primeiro contato da Casa com a família."
          checked={opcoes.principal}
          onChange={(e) => setOpcoes({ ...opcoes, principal: e.target.checked })}
        />
        <CaixaSelecao
          label="Contato de emergência"
          checked={opcoes.contatoEmergencia}
          onChange={(e) => setOpcoes({ ...opcoes, contatoEmergencia: e.target.checked })}
        />
        <CaixaSelecao
          label="Autorizado a buscar a criança"
          checked={opcoes.autorizadoBuscar}
          onChange={(e) => setOpcoes({ ...opcoes, autorizadoBuscar: e.target.checked })}
        />
      </div>
    </>
  );

  return (
    <Cartao
      titulo="Responsáveis"
      acao={
        podeEditar ? (
          <Botao
            variante="contorno"
            tamanho="pequeno"
            className="print:hidden"
            icone={<Plus size={16} aria-hidden />}
            onClick={abrirVincular}
          >
            Vincular responsável
          </Botao>
        ) : undefined
      }
    >
      {vinculos.length === 0 ? (
        <EstadoVazio mensagem="Nenhum responsável vinculado a este aluno." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vinculos.map((vinc) => (
            <div key={vinc.id} className="space-y-2 rounded-input border border-divisor p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-texto">{vinc.responsavel.nome}</span>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variante="info">{rotuloParentesco(vinc.parentesco)}</Badge>
                  {vinc.principal && <Badge variante="sucesso">Principal</Badge>}
                  {vinc.contatoEmergencia && <Badge variante="aviso">Emergência</Badge>}
                  <Badge variante={vinc.autorizadoBuscar ? "sucesso" : "perigo"}>
                    {vinc.autorizadoBuscar ? "Pode buscar" : "Não busca"}
                  </Badge>
                </div>
              </div>
              <p className="text-corpo-sm text-texto-secundario">
                Celular:{" "}
                <a href={`tel:${vinc.responsavel.celular}`} className="text-secundaria hover:underline">
                  {formatarTelefone(vinc.responsavel.celular)}
                </a>
              </p>
              {vinc.responsavel.email && (
                <p className="text-corpo-sm text-texto-secundario">E-mail: {vinc.responsavel.email}</p>
              )}
              {vinc.responsavel.endereco && (
                <p className="text-corpo-sm text-texto-secundario">Endereço: {vinc.responsavel.endereco}</p>
              )}
              {podeEditar && (
                <div className="flex flex-wrap gap-2 pt-1 print:hidden">
                  <Botao
                    variante="fantasma"
                    tamanho="pequeno"
                    icone={<UserPen size={16} aria-hidden />}
                    onClick={() => setEditandoDados(vinc)}
                  >
                    Editar dados
                  </Botao>
                  <Botao
                    variante="fantasma"
                    tamanho="pequeno"
                    icone={<Pencil size={16} aria-hidden />}
                    onClick={() => abrirEditar(vinc)}
                  >
                    Editar vínculo
                  </Botao>
                  <Botao
                    variante="fantasma"
                    tamanho="pequeno"
                    icone={<Trash2 size={16} aria-hidden />}
                    onClick={() => {
                      setErro("");
                      setRemovendo(vinc);
                    }}
                  >
                    Desvincular
                  </Botao>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        aberto={modo !== "fechado"}
        aoFechar={() => setModo("fechado")}
        titulo={modo === "editar" ? `Editar vínculo: ${editando?.responsavel.nome ?? ""}` : "Vincular responsável"}
      >
        <form onSubmit={salvar} className="flex flex-col gap-4">
          {modo === "vincular" && !escolhido && !novo && (
            <>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Buscar responsável já cadastrado"
                    placeholder="Nome (ex.: irmãos usam o mesmo responsável)"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void pesquisar();
                      }
                    }}
                  />
                </div>
                <Botao variante="contorno" onClick={pesquisar}>
                  Buscar
                </Botao>
              </div>
              {resultados && resultados.length === 0 && (
                <p className="text-corpo-sm text-texto-secundario">Nenhum responsável encontrado com esse nome.</p>
              )}
              {resultados && resultados.length > 0 && (
                <ul className="divide-y divide-divisor rounded-input border border-divisor">
                  {resultados.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-2 px-3 py-2">
                      <span className="text-corpo-sm text-texto">
                        <strong>{r.nome}</strong> • {formatarTelefone(r.celular)}
                      </span>
                      <Botao tamanho="pequeno" variante="contorno" onClick={() => setEscolhido(r)}>
                        Escolher
                      </Botao>
                    </li>
                  ))}
                </ul>
              )}
              <Botao variante="fantasma" onClick={() => setNovo(true)}>
                Cadastrar novo responsável
              </Botao>
            </>
          )}

          {modo === "vincular" && escolhido && (
            <p className="rounded-input bg-fundo p-3 text-corpo-sm text-texto">
              <strong>{escolhido.nome}</strong> • {formatarTelefone(escolhido.celular)}{" "}
              <button type="button" className="ml-2 text-secundaria hover:underline" onClick={() => setEscolhido(null)}>
                trocar
              </button>
            </p>
          )}

          {modo === "vincular" && novo && (
            <>
              <Input label="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} required minLength={2} />
              <Input
                label="Celular com DDD"
                inputMode="tel"
                placeholder="(83) 99999-0000"
                value={celular}
                onChange={(e) => setCelular(e.target.value)}
                required
              />
              <Input label="E-mail (opcional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="button" className="self-start text-corpo-sm text-secundaria hover:underline" onClick={() => setNovo(false)}>
                Buscar um já cadastrado
              </button>
            </>
          )}

          {(modo === "editar" || escolhido || novo) && camposVinculo}

          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setModo("fechado")}>
              Cancelar
            </Botao>
            {(modo === "editar" || escolhido || novo) && (
              <Botao type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar"}
              </Botao>
            )}
          </div>
        </form>
      </Modal>

      {editandoDados && (
        <EditarDadosResponsavel
          key={editandoDados.responsavel.id}
          responsavel={editandoDados.responsavel}
          criancaId={criancaId}
          aoFechar={() => setEditandoDados(null)}
          aoSalvar={() => {
            setEditandoDados(null);
            aoAlterar();
          }}
        />
      )}

      <Modal aberto={removendo !== null} aoFechar={() => setRemovendo(null)} titulo="Desvincular responsável">
        <div className="flex flex-col gap-4">
          <p className="text-corpo text-texto">
            {removendo?.responsavel.nome} deixa de ser responsável por esta criança. O cadastro continua
            existindo e pode ser vinculado de novo.
          </p>
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setRemovendo(null)}>
              Cancelar
            </Botao>
            <Botao variante="perigo" onClick={confirmarRemocao} disabled={salvando}>
              {salvando ? "Removendo..." : "Desvincular"}
            </Botao>
          </div>
        </div>
      </Modal>
    </Cartao>
  );
}
