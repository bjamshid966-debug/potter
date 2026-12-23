"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Check, RotateCcw, ShoppingBag, X } from "lucide-react";
import { fmt, glazeById, glazes, products, type Category, type Product } from "@/lib/data";
import { useShop, useUi, type SortKey } from "@/lib/store";
import Silhouette from "./Silhouette";

const cats: (Category | "all")[] = ["all", "Вазы и кувшины", "Посуда", "Для дома"];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active} className={`rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-bone bg-bone text-kiln" : "border-edge text-dust hover:border-dust hover:text-bone"}`}>
      {children}
    </button>
  );
}

function ProductModal({ p }: { p: Product }) {
  const open = useUi((s) => s.open);
  const add = useShop((s) => s.add);
  const [glaze, setGlaze] = useState(p.glazes[0]);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && open(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-kiln/85 backdrop-blur-sm sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => open(null)}>
      <motion.div role="dialog" aria-modal="true" aria-label={p.name} onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", damping: 28, stiffness: 280 }}
        className="grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-edge bg-clay sm:grid-cols-2 sm:rounded-3xl">
        <div className="grid min-h-[260px] place-items-center bg-[radial-gradient(ellipse_at_50%_40%,#33281f,#1D1815)] p-8">
          <div className="h-[260px] w-[200px] sm:h-[340px]"><Silhouette profile={p.profile} aspect={Math.min(p.aspect, 1.6)} color={glazeById(glaze).color} label={p.name} /></div>
        </div>
        <div className="p-7 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-sm text-dust">{p.category}</p><h3 className="h-display mt-1 text-3xl">{p.name}</h3></div>
            <button onClick={() => open(null)} aria-label="Закрыть" className="rounded-full border border-edge p-2 text-dust hover:text-bone"><X size={18} /></button>
          </div>
          <p className="mt-4 text-dust">{p.blurb}</p>
          <p className="mt-4 text-sm text-dust">{p.size}{p.volume ? `, ${p.volume}` : ""}</p>
          <ul className="mt-4 space-y-2">{p.details.map((d) => <li key={d} className="flex gap-3 text-[15px]"><Check size={17} className="mt-0.5 shrink-0 text-celadon" />{d}</li>)}</ul>
          <div className="mt-6">
            <p className="mb-2 text-sm text-dust">Глазурь: <span className="text-bone">{glazeById(glaze).name}</span></p>
            <div className="flex gap-2" role="radiogroup" aria-label="Глазурь">
              {p.glazes.map((id) => (
                <button key={id} role="radio" aria-checked={glaze === id} aria-label={glazeById(id).name} onClick={() => setGlaze(id)}
                  className={`h-9 w-9 rounded-full border-2 ${glaze === id ? "border-bone" : "border-transparent"}`} style={{ background: glazeById(id).color }} />
              ))}
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-edge pt-6">
            <span className="h-display text-3xl">{fmt(p.price)} ₽</span>
            <button className="btn btn-primary" onClick={() => { add({ id: p.id, glaze }); setAdded(true); setTimeout(() => open(null), 350); }}>
              {added ? <><Check size={17} /> Добавлено</> : <><ShoppingBag size={17} /> В корзину</>}
            </button>
          </div>
          <p className="mt-3 text-sm text-dust">{p.stock <= 4 ? `Осталось ${p.stock} шт.` : "В наличии"}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Catalog() {
  const s = useUi();
  const list = useMemo(() => {
    const r = products.filter((p) => (s.category === "all" || p.category === s.category) && (s.glaze === "all" || p.glazes.includes(s.glaze)));
    const by: Record<SortKey, (a: Product, b: Product) => number> = { default: () => 0, "price-asc": (a, b) => a.price - b.price, "price-desc": (a, b) => b.price - a.price };
    return [...r].sort(by[s.sort]);
  }, [s.category, s.glaze, s.sort]);
  const current = products.find((p) => p.id === s.openId);

  return (
    <section id="catalog" className="section">
      <div className="container-x">
        <h2 className="h-display max-w-2xl text-4xl md:text-6xl">Что есть в наличии</h2>
        <p className="mt-4 max-w-xl text-dust">Каждая вещь сделана вручную, поэтому оттенок глазури у вас может немного отличаться от картинки.</p>

        <div className="mt-10 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 w-20 text-sm text-dust">Раздел</span>
            {cats.map((c) => <Chip key={c} active={s.category === c} onClick={() => s.setCategory(c)}>{c === "all" ? "Все" : c}</Chip>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 w-20 text-sm text-dust">Глазурь</span>
            <Chip active={s.glaze === "all"} onClick={() => s.setGlaze("all")}>Все</Chip>
            {glazes.map((g) => (
              <button key={g.id} onClick={() => s.setGlaze(g.id)} aria-pressed={s.glaze === g.id}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${s.glaze === g.id ? "border-bone bg-bone text-kiln" : "border-edge text-dust hover:border-dust hover:text-bone"}`}>
                <span className="h-3 w-3 rounded-full" style={{ background: g.color }} />{g.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-3 text-sm text-dust">Сортировка
              <select className="field !w-auto !py-2" value={s.sort} onChange={(e) => s.setSort(e.target.value as SortKey)}>
                <option value="default">По умолчанию</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option>
              </select>
            </label>
            <button onClick={s.reset} className="inline-flex items-center gap-2 text-sm text-dust hover:text-bone"><RotateCcw size={15} /> Сбросить</button>
          </div>
        </div>

        <p className="mt-8 text-sm text-dust" aria-live="polite">Найдено изделий: {list.length}</p>
        <LayoutGroup>
          <motion.div layout className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {list.map((p) => {
                const gl = s.glaze !== "all" && p.glazes.includes(s.glaze) ? s.glaze : p.glazes[0];
                return (
                  <motion.button layout key={p.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}
                    onClick={() => s.open(p.id)} className="group text-left">
                    <div className="grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl border border-edge bg-[radial-gradient(ellipse_at_50%_40%,#2f251d,#1D1815)] p-6 transition-colors group-hover:border-celadon/60">
                      <div className="h-full w-[62%] transition-transform duration-500 group-hover:scale-105"><Silhouette profile={p.profile} aspect={Math.min(p.aspect, 1.6)} color={glazeById(gl).color} label={p.name} /></div>
                    </div>
                    <h3 className="mt-3 font-display text-lg leading-tight">{p.name}</h3>
                    <p className="mt-1 text-sm text-dust">{fmt(p.price)} ₽</p>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
        {list.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-edge p-10 text-center text-dust">
            Такого сочетания пока нет. <button onClick={s.reset} className="text-celadon underline underline-offset-4">Сбросьте фильтры</button>.
          </div>
        )}
      </div>
      <AnimatePresence>{current && <ProductModal key={current.id} p={current} />}</AnimatePresence>
    </section>
  );
}
