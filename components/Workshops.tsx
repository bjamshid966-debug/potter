"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CheckCircle2, Clock, Users } from "lucide-react";
import { fmt, sessions } from "@/lib/data";

const dateFmt = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "short", timeZone: "UTC" });

export default function Workshops() {
  const [sid, setSid] = useState("s1");
  const [seat, setSeat] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState<{ name?: string; phone?: string; seat?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "fail">("idle");
  const [code, setCode] = useState("");
  const s = sessions.find((x) => x.id === sid)!;
  const free = s.seats - s.taken.length;

  const pick = (id: string) => { setSid(id); setSeat(null); setErr({}); setState("idle"); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof err = {};
    if (name.trim().length < 2) er.name = "Укажите имя";
    if (phone.replace(/\D/g, "").length < 9) er.phone = "Введите номер с кодом страны";
    if (seat === null) er.seat = "Выберите место за кругом";
    setErr(er);
    if (Object.keys(er).length) return;
    setState("sending");
    try {
      const res = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "workshop", name, phone, sessionId: s.id, seat }) });
      const j = await res.json();
      if (!res.ok || !j.ok) throw new Error();
      setCode(j.id); setState("done");
    } catch { setState("fail"); }
  };

  return (
    <section id="workshops" className="section bg-clay">
      <div className="container-x">
        <h2 className="h-display max-w-2xl text-4xl md:text-6xl">Мастер-классы</h2>
        <p className="mt-4 max-w-xl text-dust">Занятия на гончарном круге и в ручной лепке. Фартук, глина и обжиг вашей работы входят в стоимость.</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr]">
          <ul className="space-y-3">
            {sessions.map((x) => {
              const left = x.seats - x.taken.length;
              const active = x.id === sid;
              return (
                <li key={x.id}>
                  <button onClick={() => pick(x.id)} aria-pressed={active} disabled={left === 0}
                    className={`w-full rounded-2xl border p-5 text-left transition-colors ${active ? "border-celadon bg-kiln2" : "border-edge hover:border-dust"} disabled:opacity-50`}>
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-display text-xl leading-snug">{x.title}</h3>
                      <span className="shrink-0 font-display text-xl">{fmt(x.price)} ₽</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-dust">
                      <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} />{dateFmt(x.date)}, {x.time}</span>
                      <span className="inline-flex items-center gap-1.5"><Clock size={15} />{x.duration}</span>
                      <span className="inline-flex items-center gap-1.5"><Users size={15} />{left === 0 ? "мест нет" : `свободно ${left} из ${x.seats}`}</span>
                    </div>
                    <p className="mt-2 text-sm text-dust">Уровень: {x.level}</p>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="h-fit rounded-3xl border border-edge bg-kiln p-6 sm:p-8 lg:sticky lg:top-24">
            <AnimatePresence mode="wait">
              {state === "done" ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
                  <CheckCircle2 className="mx-auto text-celadon" size={48} />
                  <h3 className="h-display mt-5 text-3xl">Место {seat! + 1} за вами</h3>
                  <p className="mx-auto mt-3 max-w-xs text-dust">Запись {code}: {s.title}, {dateFmt(s.date)} в {s.time}. Мы позвоним для подтверждения.</p>
                </motion.div>
              ) : (
                <motion.form key="f" onSubmit={submit} noValidate className="space-y-5" exit={{ opacity: 0 }}>
                  <div>
                    <p className="font-display text-2xl">{s.title}</p>
                    <p className="mt-1 text-sm text-dust">{dateFmt(s.date)}, {s.time}. Свободно мест: {free}</p>
                  </div>
                  <fieldset>
                    <legend className="mb-3 text-sm text-dust">Выберите круг</legend>
                    <div className="grid grid-cols-5 gap-3">
                      {Array.from({ length: s.seats }, (_, i) => {
                        const taken = s.taken.includes(i); const on = seat === i;
                        return (
                          <button type="button" key={i} disabled={taken} onClick={() => setSeat(i)} aria-pressed={on} aria-label={`Круг ${i + 1}${taken ? ", занят" : ""}`}
                            className={`grid aspect-square place-items-center rounded-full border text-sm transition-colors ${taken ? "border-edge/50 text-edge line-through" : on ? "border-ember bg-ember text-kiln" : "border-edge hover:border-celadon"}`}>
                            {i + 1}
                          </button>
                        );
                      })}
                    </div>
                    {err.seat && <p role="alert" className="mt-2 text-sm text-ember">{err.seat}</p>}
                  </fieldset>
                  <label className="block"><span className="mb-1.5 block text-sm text-dust">Имя</span>
                    <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!err.name} />
                    {err.name && <p role="alert" className="mt-1.5 text-sm text-ember">{err.name}</p>}</label>
                  <label className="block"><span className="mb-1.5 block text-sm text-dust">Телефон</span>
                    <input className="field" type="tel" placeholder="+998" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" aria-invalid={!!err.phone} />
                    {err.phone && <p role="alert" className="mt-1.5 text-sm text-ember">{err.phone}</p>}</label>
                  {state === "fail" && <p role="alert" className="text-sm text-ember">Не удалось записаться. Попробуйте ещё раз.</p>}
                  <button className="btn btn-primary w-full justify-center disabled:opacity-60" disabled={state === "sending" || free === 0}>
                    {state === "sending" ? "Записываем..." : `Записаться за ${fmt(s.price)} ₽`}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
