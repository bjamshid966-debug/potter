"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { care } from "@/lib/data";

export default function Care() {
  const [i, setI] = useState(0);
  return (
    <section id="care" className="section bg-clay">
      <div className="container-x">
        <h2 className="h-display max-w-2xl text-4xl md:text-6xl">Как ухаживать за керамикой</h2>
        <div role="tablist" aria-label="Тип изделия" className="mt-10 flex gap-2">
          {care.map((c, k) => (
            <button key={c.tab} role="tab" id={`tab-${k}`} aria-selected={i === k} aria-controls={`panel-${k}`} onClick={() => setI(k)}
              className={`rounded-full border px-5 py-2.5 text-sm transition-colors ${i === k ? "border-bone bg-bone text-kiln" : "border-edge text-dust hover:text-bone"}`}>
              {c.tab}
            </button>
          ))}
        </div>
        <div className="mt-8 min-h-[190px]">
          <AnimatePresence mode="wait">
            <motion.ul key={i} role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
              className="max-w-2xl divide-y divide-edge border-y border-edge">
              {care[i].items.map((t) => <li key={t} className="py-4 text-lg leading-relaxed">{t}</li>)}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
