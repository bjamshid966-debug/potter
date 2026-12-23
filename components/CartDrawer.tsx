"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { fmt, glazeById, products } from "@/lib/data";
import { useShop } from "@/lib/store";
import Silhouette from "./Silhouette";

export function useCartTotals() {
  const lines = useShop((s) => s.lines);
  const rows = lines.map((l) => {
    const p = products.find((x) => x.id === l.id);
    const price = l.custom ? l.custom.price : p?.price ?? 0;
    const name = l.custom ? "Ваза по вашей форме" : p?.name ?? "";
    return { ...l, price, name, p };
  });
  const sum = rows.reduce((n, r) => n + r.price * r.qty, 0);
  return { rows, sum, count: rows.reduce((n, r) => n + r.qty, 0) };
}

export default function CartDrawer() {
  const { drawer, setDrawer, setQty, remove } = useShop();
  const { rows, sum } = useCartTotals();

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [drawer, setDrawer]);

  return (
    <AnimatePresence>
      {drawer && (
        <motion.div className="fixed inset-0 z-[70] bg-kiln/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
          <motion.aside role="dialog" aria-modal="true" aria-label="Корзина" onClick={(e) => e.stopPropagation()}
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 300 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-edge bg-clay">
            <div className="flex items-center justify-between border-b border-edge p-5">
              <h2 className="font-display text-2xl">Корзина</h2>
              <button onClick={() => setDrawer(false)} aria-label="Закрыть корзину" className="rounded-full border border-edge p-2 text-dust hover:text-bone"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {rows.length === 0 ? (
                <p className="mt-10 text-center text-dust">Здесь пока пусто. Загляните в <a href="#catalog" onClick={() => setDrawer(false)} className="text-celadon underline underline-offset-4">каталог</a>.</p>
              ) : (
                <ul className="space-y-5">
                  {rows.map((r) => (
                    <li key={r.key} className="flex gap-4">
                      <div className="h-24 w-20 shrink-0 rounded-xl border border-edge bg-kiln p-2">
                        <Silhouette profile={r.custom ? r.custom.profile : r.p!.profile} aspect={r.custom ? 1.5 : Math.min(r.p!.aspect, 1.6)} color={glazeById(r.glaze).color} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium leading-snug">{r.name}</p>
                        <p className="mt-0.5 text-sm text-dust">{glazeById(r.glaze).name}{r.custom ? ", на заказ" : ""}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-edge">
                            <button className="p-2" aria-label="Меньше" onClick={() => setQty(r.key, r.qty - 1)}><Minus size={14} /></button>
                            <span className="w-7 text-center text-sm" aria-live="polite">{r.qty}</span>
                            <button className="p-2" aria-label="Больше" onClick={() => setQty(r.key, r.qty + 1)}><Plus size={14} /></button>
                          </div>
                          <span>{fmt(r.price * r.qty)} ₽</span>
                        </div>
                      </div>
                      <button onClick={() => remove(r.key)} aria-label={`Удалить ${r.name}`} className="self-start p-1 text-dust hover:text-ember"><Trash2 size={16} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {rows.length > 0 && (
              <div className="border-t border-edge p-5">
                <div className="mb-4 flex justify-between text-lg"><span>Товары</span><span className="font-display text-2xl">{fmt(sum)} ₽</span></div>
                <a href="#order" onClick={() => setDrawer(false)} className="btn btn-primary w-full justify-center">Оформить заказ</a>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
