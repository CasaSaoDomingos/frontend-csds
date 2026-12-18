"use client";

import { useState, type FormEvent } from "react";
import { Users } from "lucide-react";
import { useAtualizarConsultas, useConsulta } from "@/hooks/useConsulta";
import { formatarTelefone } from "@/lib/telefone";
import { atualizarResponsavel, buscarResponsavel } from "@/services/responsaveis";
import type { Responsavel } from "@/types/responsavel";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type EditarDadosResponsavelProps = {
  responsavel: Responsavel;
  /** Criança da ficha aberta: fica de fora da lista de "outras fichas". */
  criancaId: string;
  aoFechar: () => void;
  /** Chamado depois de salvar: recarregue a ficha aberta. */
  aoSalvar: () => void;
};

/**
 * Modal "Editar dados" de um responsável: nome, celular, e-mail e endereço.
 * O cadastro do responsável é um só para todas as crianças vinculadas (caso de irmãos),
 * então a correção aparece em todas as fichas. O formulário começa com os dados atuais:
 * monte o modal só quando for abrir.
 */
export function EditarDadosResponsavel({ responsavel, criancaId, aoFechar, aoSalvar }: EditarDadosResponsavelProps) {
  const [nome, setNome] = useState(responsavel.nome);
  const [celular, setCelular] = useState(formatarTelefone(responsavel.celular) ?? "");
  const [email, setEmail] = useState(responsavel.email ?? "");
  const [endereco, setEndereco] = useState(responsavel.endereco ?? "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const atualizarConsultas = useAtualizarConsultas();

  const { dados: detalhe, carregando } = useConsulta(["responsavel", responsavel.id], () =>
    buscarResponsavel(responsavel.id),
  );
  const outrasCriancas = detalhe?.criancas.filter((v) => v.crianca.id !== criancaId) ?? [];

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      // E-mail e endereço vazios apagam o valor antigo.
      await atualizarResponsavel(responsavel.id, {
        nome: nome.trim(),
        celular,
        email: email.trim(),
        endereco: endereco.trim(),
      });
      // A ficha aberta recarrega no lugar. As fichas dos irmãos já são conferidas
      // de novo com a API quando forem abertas.
      void atualizarConsultas("responsavel");
      aoSalvar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar.");
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo={`Editar dados: ${responsavel.nome}`}>
      <form onSubmit={salvar} className="flex flex-col gap-4">
        <div className="flex gap-3 rounded-input bg-azul-suave p-3 text-corpo-sm text-texto">
          <Users size={20} aria-hidden className="shrink-0 text-secundaria" />
          {carregando && !detalhe ? (
            <p>Conferindo as crianças vinculadas a este responsável...</p>
          ) : outrasCriancas.length > 0 ? (
            <div className="grid gap-1">
              <p>
                A mudança vale para <strong>todas</strong> as crianças vinculadas a este responsável. Também
                aparece na ficha de:
              </p>
              <ul className="list-disc pl-5">
                {outrasCriancas.map((v) => (
                  <li key={v.id}>
                    {v.crianca.nome}
                    {!v.crianca.ativo && " (inativo)"}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p>Só esta criança está vinculada a este responsável.</p>
          )}
        </div>

        <Input
          label="Nome completo"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          minLength={2}
          maxLength={150}
        />
        <Input
          label="Celular com DDD"
          inputMode="tel"
          placeholder="(83) 99999-0000"
          value={celular}
          onChange={(e) => setCelular(e.target.value)}
          required
        />
        <Input
          label="E-mail (opcional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={191}
        />
        <AreaTexto
          label="Endereço (opcional)"
          rows={2}
          value={endereco}
          onChange={(e) => setEndereco(e.target.value)}
          maxLength={255}
        />

        {erro && <MensagemErro mensagem={erro} />}
        <div className="flex justify-end gap-2">
          <Botao variante="contorno" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
