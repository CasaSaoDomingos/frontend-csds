import { BookOpen, Music, Monitor, Brush, Heart, Gift, Share2, Activity } from "lucide-react";

type IconeInformativoProps = { nome: string };

export function IconeInformativo({ nome }: IconeInformativoProps) {
  switch (nome) {
    case "livro": return <BookOpen aria-hidden="true" />;
    case "musica": return <Music aria-hidden="true" />;
    case "computador": return <Monitor aria-hidden="true" />;
    case "arte": return <Brush aria-hidden="true" />;
    case "esporte": return <Activity aria-hidden="true" />;
    case "presente": return <Gift aria-hidden="true" />;
    case "compartilhar": return <Share2 aria-hidden="true" />;
    default: return <Heart aria-hidden="true" />;
  }
}
