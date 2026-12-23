import { Flame } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-edge py-12">
      <div className="container-x flex flex-col justify-between gap-6 text-sm text-dust md:flex-row md:items-center">
        <a href="#top" className="flex items-center gap-2 font-display text-2xl text-bone"><Flame size={20} className="text-ember" aria-hidden /> ОБЖИГ</a>
        <p>Керамическая студия. Ташкент, мастерская по записи.</p>
        <p>© {new Date().getFullYear()} ОБЖИГ. Все права защищены.</p>
      </div>
    </footer>
  );
}
