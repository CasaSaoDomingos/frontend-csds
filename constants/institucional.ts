/**
 * Textos fixos da página pública e do login, iguais ao Figma ("Landing page · Desktop" e "Login · Desktop").
 * Os números da Casa vêm da API (GET /publico/institucional).
 */
import type { LucideIcon } from "lucide-react";
import { BookOpen, Brush, Gift, Heart, Medal, Monitor, Music, Share2, Sparkles } from "lucide-react";

export const INSTITUICAO = {
  nome: "Casa São Domingos Sávio",
  subtituloLogo: "Sistema de acompanhamento",
  chamada: "Cada criança acompanhada de perto.",
  descricao:
    "Oficinas, reforço escolar e acompanhamento no contraturno, para que crianças e adolescentes cresçam com cuidado e oportunidade.",
  rodape: "Oficinas e acompanhamento no contraturno escolar para crianças e adolescentes.",
} as const;

/** Painel azul do login (e das telas de recuperação de senha). */
export const LOGIN = {
  sobretitulo: "Acompanhamento de crianças e adolescentes",
  descricao:
    "Presença, comportamento e desenvolvimento das crianças da Casa reunidos em um só lugar, para a equipe cuidar melhor de cada uma.",
} as const;

export const QUEM_SOMOS = {
  titulo: "Um lugar para aprender, conviver e crescer",
  paragrafos: [
    "A Casa São Domingos Sávio recebe crianças e adolescentes no contraturno escolar, com oficinas de arte, esporte, música, tecnologia e reforço escolar.",
    "Cada criança é acompanhada de perto pela equipe: presença, comportamento e desenvolvimento ficam registrados, para que ninguém fique para trás.",
  ],
} as const;

export type ItemInformativo = { titulo: string; descricao: string; Icone: LucideIcon };

export const OFICINAS_SITE: ItemInformativo[] = [
  { titulo: "Reforço escolar", descricao: "Apoio nas tarefas e no conteúdo da escola, em pequenos grupos.", Icone: BookOpen },
  { titulo: "Música", descricao: "Instrumentos, canto e ritmo para desenvolver a escuta e a disciplina.", Icone: Music },
  { titulo: "Artes", descricao: "Desenho, pintura e trabalhos manuais no ateliê.", Icone: Brush },
  { titulo: "Judô e Educação Física", descricao: "Esporte, respeito às regras e cuidado com o corpo.", Icone: Medal },
  { titulo: "Balé e Dança", descricao: "Expressão, coordenação e trabalho em grupo.", Icone: Sparkles },
  { titulo: "Informática", descricao: "Primeiros passos no computador e uso seguro da internet.", Icone: Monitor },
];

export const FORMAS_DE_AJUDAR: ItemInformativo[] = [
  { titulo: "Seja voluntário", descricao: "Compartilhe seu tempo e seu talento em uma das oficinas.", Icone: Heart },
  { titulo: "Faça uma doação", descricao: "Materiais escolares, alimentos e recursos mantêm as atividades.", Icone: Gift },
  { titulo: "Divulgue", descricao: "Conte sobre a Casa para quem também pode ajudar.", Icone: Share2 },
];

/** Contato público da Casa, mostrado no rodapé do site (não está no Figma). */
export const CONTATO = {
  endereco: "Comunidade Porteira de Pedra, distrito de Santa Terezinha, Campina Grande – PB, Brasil.",
  telefone: "(83) 98823-5165",
  /** Mesmo número, com o código do país, para os links de ligação e de WhatsApp. */
  telefoneInternacional: "5583988235165",
  cnpj: "48.200.461/0001-34",
} as const;

/** Âncoras das seções, usadas no cabeçalho e no rodapé. */
export const LINKS_SITE = [
  { rotulo: "Quem somos", href: "/#quem-somos" },
  { rotulo: "Oficinas", href: "/#oficinas" },
  { rotulo: "Como ajudar", href: "/#como-ajudar" },
] as const;
