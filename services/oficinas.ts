import { api } from "@/services/api";
import type {
  AtualizarOficina,
  NovaOficina,
  Oficina,
  OficinaDetalhe,
} from "@/types/oficina";

export function listarOficinas() {
  return api<Oficina[]>("/oficinas");
}

export function buscarOficina(id: string) {
  return api<OficinaDetalhe>(`/oficinas/${id}`);
}

export function criarOficina(dados: NovaOficina) {
  return api<{ message: string; oficina: Oficina }>("/oficinas", {
    method: "POST",
    body: dados,
  });
}

export function atualizarOficina(id: string, dados: AtualizarOficina) {
  return api<{ message: string; oficina: Oficina }>(`/oficinas/${id}`, {
    method: "PUT",
    body: dados,
  });
}

export function desativarOficina(id: string) {
  return api<{ message?: string }>(`/oficinas/${id}`, {
    method: "DELETE",
  });
}
