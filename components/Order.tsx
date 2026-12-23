"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import { fmt, glazeById } from "@/lib/data";
import { useShop } from "@/lib/store";
import { useCartTotals } from "./CartDrawer";

const delivery = [
  { id: "pickup", label: "Самовывоз из мастерской", cost: 0 },
  { id: "courier", label: "Курьер по городу", cost: 600 },
  { id: "post", label: "Почта в другой город", cost: 900 },
];
const FREE_FROM = 12000;

interface F { name: string; phone: string; email: string; delivery: string; address: string; comment: string; consent: boolean }
type E = Partial<Record<keyof F | "cart", string>>;
const empty: F = { name: "", phone: "", email: "", delivery: "pickup", address: "", comment: "", consent: false };

function validate(f: F, hasItems: boolean): E {
  const e: E = {};
  if (!hasItems) e.cart = "Корзина пуста. Добавьте изделия из каталога.";
  if (f.name.trim().length < 2) e.name = "Укажите имя, минимум 2 буквы";
  if (f.phone.replace(/\D/g, "").length < 9) e.phone = "Введите номер с кодом страны, например +998 90 123 45 67";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = "Проверьте адрес почты, например name@mail.ru";
  if (f.delivery !== "pickup" && f.address.trim().length < 5) e.address = "Укажите город, улицу и дом";
  if (!f.consent) e.consent = "Нужно согласие на обработку данных";
  return e;
}

export default function Order() {
  const { rows, sum } = useCartTotals();
  const clear = useShop((s) => s.clear);
  const [f, setF] = useState<F>(empty);
  const [errors, setErrors] = useState<E>({});
  const [touched, setTouched] = useState<Partial<Record<keyof F | "cart", boolean>>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "fail">("idle");
  const [id, setId] = useState("");

  const d = delivery.find((x) => x.id === f.delivery)!;
  const shipCost = sum >= FREE_FROM ? 0 : d.cost;
  const total = sum + shipCost;

  const set = <K extends keyof F>(k: K, v: F[K]) => {
    const n = { ...f, [k]: v }; setF(n);
    if (touched[k]) setErrors(validate(n, rows.length > 0));
  };
  const blur = (k: keyof F) => { setTouched({ ...touched, [k]: true }); setErrors(validate(f, rows.length > 0)); };
  const show = (k: keyof F | "cart") => (touched[k] ? errors[k] : undefined);
  const A = (k: keyof F) => (show(k) ? { "aria-invalid": true, "aria-describedby": `o-${k}` } : {});
  const Er = ({ k }: { k: keyof F | "cart" }) => (show(k) ? <p id={`o-${k}`} role="alert" className="mt-1.5 text-sm text-ember">{show(k)}</p> : null);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(f, rows.length > 0); setErrors(e);
    setTouched({ name: true, phone: true, email: true, address: true, consent: true, cart: true });
    if (Object.keys(e).length) return;
    setState("sending");
    try {
      const res = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "order", ...f, lines: rows.map((r) => ({ id: r.id, glaze: r.glaze, qty: r.qty })) }) });
      const j = await res.json();
      if (!res.ok || !j.ok) throw new Error();
      setId(j.id); setState("done"); clear();
    } catch { setState("fail"); }
  };

  return (
    <section id="order" className="section">
      <div className="container-x grid gap-12 lg:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-3xl border border-edge bg-clay p-6 sm:p-9">
          <AnimatePresence mode="wait">
            {state === "done" ? (
              <motion.div key="ok" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center">
                <CheckCircle2 className="mx-auto text-celadon" size={52} />
                <h3 className="h-display mt-6 text-3xl">Заказ {id} принят</h3>
                <p className="mx-auto mt-3 max-w-sm text-dust">Мы напишем на {f.email} и позвоним по номеру {f.phone}, чтобы подтвердить состав и сроки.</p>
                <button className="btn btn-ghost mt-8" onClick={() => { setF(empty); setTouched({}); setErrors({}); setState("idle"); }}>Оформить ещё один</button>
              </motion.div>
            ) : (
              <motion.form key="f" onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2" exit={{ opacity: 0 }}>
                <h2 className="h-display text-3xl sm:col-span-2 md:text-4xl">Оформление заказа</h2>
                <label><span className="mb-1.5 block text-sm text-dust">Имя</span>
                  <input className="field" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")} {...A("name")} /><Er k="name" /></label>
                <label><span className="mb-1.5 block text-sm text-dust">Телефон</span>
                  <input className="field" type="tel" autoComplete="tel" placeholder="+998" value={f.phone} onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} {...A("phone")} /><Er k="phone" /></label>
                <label className="sm:col-span-2"><span className="mb-1.5 block text-sm text-dust">Почта</span>
                  <input className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} {...A("email")} /><Er k="email" /></label>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-2 text-sm text-dust">Получение</legend>
                  <div className="space-y-2">
                    {delivery.map((x) => (
                      <label key={x.id} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-edge px-4 py-3 hover:border-dust">
                        <span className="flex items-center gap-3 text-[15px]">
                          <input type="radio" name="delivery" className="accent-[#9DBFA8]" checked={f.delivery === x.id} onChange={() => set("delivery", x.id)} />{x.label}
                        </span>
                        <span className="text-sm text-dust">{x.cost === 0 || sum >= FREE_FROM ? "бесплатно" : `${fmt(x.cost)} ₽`}</span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-dust">Доставка бесплатна от {fmt(FREE_FROM)} ₽.</p>
                </fieldset>
                {f.delivery !== "pickup" && (
                  <label className="sm:col-span-2"><span className="mb-1.5 block text-sm text-dust">Адрес доставки</span>
                    <input className="field" autoComplete="street-address" value={f.address} onChange={(e) => set("address", e.target.value)} onBlur={() => blur("address")} {...A("address")} /><Er k="address" /></label>
                )}
                <label className="sm:col-span-2"><span className="mb-1.5 block text-sm text-dust">Комментарий</span>
                  <textarea className="field min-h-[88px] resize-y" placeholder="Подарочная упаковка, сертификат на занятие, пожелания" value={f.comment} onChange={(e) => set("comment", e.target.value)} /></label>
                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-dust">
                    <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#9DBFA8]" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} onBlur={() => blur("consent")} />
                    Согласен на обработку персональных данных для связи по заказу</label>
                  <Er k="consent" />
                </div>
                {state === "fail" && <p role="alert" className="text-sm text-ember sm:col-span-2">Не удалось отправить заказ. Попробуйте ещё раз.</p>}
                <div className="sm:col-span-2"><Er k="cart" /></div>
                <button type="submit" disabled={state === "sending"} className="btn btn-primary justify-center sm:col-span-2 disabled:opacity-60">
                  {state === "sending" ? "Отправляем..." : <>Отправить заказ <Send size={17} /></>}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <aside className="h-fit lg:sticky lg:top-24">
          <h3 className="font-display text-2xl">Ваш заказ</h3>
          {rows.length === 0 ? (
            <p className="mt-4 text-dust">Пока ничего не выбрано. <a href="#catalog" className="text-celadon underline underline-offset-4">Перейти в каталог</a>.</p>
          ) : (
            <ul className="mt-5 divide-y divide-edge border-y border-edge">
              {rows.map((r) => (
                <li key={r.key} className="flex justify-between gap-4 py-3.5 text-[15px]">
                  <span>{r.name}<span className="block text-sm text-dust">{glazeById(r.glaze).name}, {r.qty} шт.</span></span>
                  <span>{fmt(r.price * r.qty)} ₽</span>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-5 space-y-2 text-[15px]">
            <div className="flex justify-between"><dt className="text-dust">Товары</dt><dd>{fmt(sum)} ₽</dd></div>
            <div className="flex justify-between"><dt className="text-dust">Доставка</dt><dd>{shipCost === 0 ? "бесплатно" : `${fmt(shipCost)} ₽`}</dd></div>
            <div className="flex justify-between border-t border-edge pt-3 text-lg"><dt>Итого</dt><dd className="h-display text-3xl">{fmt(total)} ₽</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
