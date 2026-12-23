"use client";
import { motion } from "framer-motion";
import { steps } from "@/lib/data";

export default function Process() {
  return (
    <section id="process" className="section">
      <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <h2 className="h-display max-w-md text-4xl md:text-6xl">Как рождается вещь</h2>
          <p className="mt-4 max-w-sm text-dust">От куска глины до готовой чашки проходит около шести недель. Ни один этап нельзя ускорить без потери качества.</p>
        </div>
        <ol className="relative border-l border-edge pl-8">
          {steps.map((s, i) => (
            <li key={s.t} className="relative pb-10 last:pb-0">
              <motion.span initial={{ scale: 0.4, backgroundColor: "#3B322B" }} whileInView={{ scale: 1, backgroundColor: i >= 2 && i <= 4 ? "#D9773A" : "#9DBFA8" }} viewport={{ once: true, margin: "-30% 0px" }}
                className="absolute -left-[41px] top-1.5 h-5 w-5 rounded-full border-4 border-kiln" />
              <h3 className="font-display text-2xl">{i + 1}. {s.t}</h3>
              <p className="mt-2 max-w-lg leading-relaxed text-dust">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
