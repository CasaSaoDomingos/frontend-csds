"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Paginacao } from "@/components/ui/Paginacao";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { formatarData, formatarDataHora } from "@/lib/datas";

type LinhaExemplo = {
  id: string;
  aluno: string;
  data: string;
  status: "Ativa" | "Pausada" | "Cancelada";
};

const dadosExemplo: LinhaExemplo[] = [
  { id: "1", aluno: "Aluno Teste 1", data: "2026-03-10T00:00:00.000Z", status: "Ativa" },
  { id: "2", aluno: "Aluno Teste 2", data: "2026-03-12T00:00:00.000Z", status: "Pausada" },
];

export default function ComponentesPage() {
  const [modalAberto, setModalAberto] = useState(false);
  const [pagina, setPagina] = useState(1);

  const colunas: ColunaTabela<LinhaExemplo>[] = [
    { chave: "aluno", cabecalho: "Aluno", renderizar: (item) => item.aluno },
    { chave: "data", cabecalho: "Data", renderizar: (item) => formatarData(item.data) },
    {
      chave: "status",
      cabecalho: "Status",
      renderizar: (item) => (
        <Badge variante={item.status === "Ativa" ? "sucesso" : "aviso"}>
          {item.status}
        </Badge>
      ),
    },
    {
      chave: "acoes",
      cabecalho: "",
      renderizar: () => (
        <Botao variante="contorno" tamanho="pequeno">
          Ver ficha
        </Botao>
      ),
    },
  ];

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <h1 className="text-titulo-pagina text-texto">Componentes Base</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CartaoMetrica
          titulo="Alunos Ativos"
          valor={128}
          cor="verde"
          variacao={{ texto: "+6 novos este mês", tendencia: "alta" }}
        />
        <CartaoMetrica
          titulo="Oficinas"
          valor={9}
          cor="azul"
          variacao={{ texto: "Sem alteração", tendencia: "neutra" }}
        />
        <CartaoMetrica
          titulo="Pendências"
          valor={3}
          cor="coral"
          variacao={{ texto: "-2 esta semana", tendencia: "queda" }}
        />
      </div>

      <Cartao
        titulo="Botões, Badges e Modal"
        acao={
          <Botao variante="fantasma" tamanho="pequeno" onClick={() => setModalAberto(true)}>
            Abrir Modal
          </Botao>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Botao variante="primario">Primário</Botao>
          <Botao variante="contorno">Contorno</Botao>
          <Botao variante="fantasma">Fantasma</Botao>
          <Botao variante="perigo">Perigo</Botao>
          <Botao tamanho="pequeno">Pequeno</Botao>
          <Botao disabled>Desabilitado</Botao>
        </div>
        <div className="mt-4 flex gap-2">
          <Badge variante="sucesso">Ativa</Badge>
          <Badge variante="aviso">Pausada</Badge>
          <Badge variante="perigo">Cancelada</Badge>
        </div>
      </Cartao>

      <Cartao titulo="Inputs e Select">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Nome" placeholder="Aluno Teste 1" />
          <Input label="Com erro" erro="Campo obrigatório" />
          <Select
            label="Oficina"
            placeholder="Selecione..."
            opcoes={[
              { valor: "1", rotulo: "Judô" },
              { valor: "2", rotulo: "Informática" },
            ]}
          />
          <Select label="Com erro" placeholder="Selecione..." erro="Selecione uma opção" opcoes={[]} />
        </div>
      </Cartao>

      <Cartao
        titulo="Alunos"
        acao={
          <Botao variante="fantasma" tamanho="pequeno">
            Ver todos
          </Botao>
        }
      >
        <Tabela colunas={colunas} dados={dadosExemplo} extrairChave={(item) => item.id} />
        <Paginacao
          paginaAtual={pagina}
          totalPaginas={16}
          totalItens={128}
          itensPorPagina={8}
          nomeItens="alunos"
          aoMudarPagina={setPagina}
        />
      </Cartao>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Carregando />
        <MensagemErro mensagem="Erro ao carregar dados." />
        <EstadoVazio mensagem="Nenhum registro encontrado." />
      </div>

      <p className="text-corpo-sm text-texto-secundario">
        Exemplo data/hora: {formatarDataHora("2026-12-10T22:40:00.000Z")}
      </p>

      <Modal aberto={modalAberto} aoFechar={() => setModalAberto(false)} titulo="Modal de Teste">
        <p className="mb-4 text-corpo">Pressione Esc ou clique fora para fechar.</p>
        <Botao onClick={() => setModalAberto(false)}>Fechar</Botao>
      </Modal>
    </main>
  );
}
