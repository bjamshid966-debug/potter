"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Menu, ShoppingBag, X } from "lucide-react";
import { useShop } from "@/lib/store";

const links = [
  { href: "#catalog", label: "Каталог" },
  { href: "#workshops", label: "Мастер-классы" },
  { href: "#process", label: "Как мы делаем" },
  { href: "#care", label: "Уход" },
  { href: "#faq", label: "Вопросы" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const count = useShop((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const setDrawer = useShop((s) => s.setDrawer);
  useEffect(() => { useShop.persist.rehydrate(); }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-edge/70 bg-kiln/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2 font-display text-2xl tracking-wide">
          <Flame size={20} className="text-ember" aria-hidden /> ОБЖИГ
        </a>
        <nav className="hidden items-center gap-8 text-sm text-dust lg:flex" aria-label="Основная навигация">
          {links.map((l) => <a key={l.href} href={l.href} className="transition-colors hover:text-bone">{l.label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setDrawer(true)} className="relative rounded-full border border-edge p-2.5 hover:border-celadon" aria-label={`Корзина, товаров: ${count}`}>
            <ShoppingBag size={19} />
            {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ember px-1 text-[11px] font-bold text-kiln">{count}</span>}
          </button>
          <button className="rounded-lg p-2 lg:hidden" aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-edge bg-kiln lg:hidden" aria-label="Мобильная навигация">
            <div className="container-x flex flex-col py-3">
              {links.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-edge/50 py-3.5 text-dust">{l.label}</a>)}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
