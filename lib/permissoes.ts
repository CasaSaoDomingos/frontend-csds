
/** Filtra o menu e verifica os perfis autorizados. */
import { ITENS_MENU } from "@/constants/menu";
import type { Perfil } from "@/types/usuario";
export const podeAcessar = (perfil: Perfil, perfis: Perfil[]) => perfis.includes(perfil);
export const itensDoMenu = (perfil: Perfil) => ITENS_MENU.filter(item => podeAcessar(perfil, item.perfis));
