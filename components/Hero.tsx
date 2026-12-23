"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { fmt, glazeById, glazes, radiusAt, shade } from "@/lib/data";
import { useShop, useUi } from "@/lib/store";

const HEIGHT_CM = 30;
const MAX_DIAM_CM = 22;

export default function Hero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const shape = useUi((s) => s.shape);
  const glazeId = useUi((s) => s.shapeGlaze);
  const setGlaze = useUi((s) => s.setShapeGlaze);
  const add = useShop((s) => s.add);

  const diam = Math.round(Math.max(...shape) * MAX_DIAM_CM);
  const price = Math.round((4500 + shape.reduce((a, b) => a + b, 0) * 650) / 100) * 100;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, drag = -1, hover = -1;
    const geo = { cx: 0, top: 0, H: 0, maxR: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = w > 900;
      geo.H = Math.min(h * (wide ? 0.62 : 0.4), 440);
      geo.maxR = geo.H * 0.36;
      geo.cx = wide ? w * 0.7 : w * 0.5;
      geo.top = wide ? h * 0.5 - geo.H / 2 + 20 : h * 0.18;
    };
    const handleAt = (x: number, y: number) => {
      const s = useUi.getState().shape;
      for (let i = 0; i < s.length; i++) {
        const hx = geo.cx + s[i] * geo.maxR, hy = geo.top + (i / (s.length - 1)) * geo.H;
        if (Math.hypot(x - hx, y - hy) < 22) return i;
      }
      return -1;
    };
    const pos = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = (e: PointerEvent) => {
      const [x, y] = pos(e); const i = handleAt(x, y);
      if (i >= 0) { drag = i; canvas.setPointerCapture(e.pointerId); }
    };
    const move = (e: PointerEvent) => {
      const [x, y] = pos(e);
      if (drag >= 0) {
        const r = Math.min(1, Math.max(0.25, (x - geo.cx) / geo.maxR));
        useUi.getState().setShapeAt(drag, r);
      } else { hover = handleAt(x, y); canvas.style.cursor = hover >= 0 ? "ew-resize" : "default"; }
    };
    const up = () => { drag = -1; };

    const draw = (now: number) => {
      const t = reduce ? 0 : now / 1000;
      const { shape: s, shapeGlaze } = useUi.getState();
      const color = glazeById(shapeGlaze).color;
      ctx.clearRect(0, 0, w, h);
      const { cx, top, H, maxR } = geo;
      const N = 70;
      const R: number[] = [];
      for (let k = 0; k <= N; k++) R.push(radiusAt(s, k / N) * maxR);

      // тень
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(cx, top + H + 8, R[N] * 1.25, 10, 0, 0, Math.PI * 2); ctx.fill();

      // силуэт
      const path = new Path2D();
      path.moveTo(cx - R[0], top);
      for (let k = 0; k <= N; k++) path.lineTo(cx + R[k], top + (k / N) * H);
      for (let k = N; k >= 0; k--) path.lineTo(cx - R[k], top + (k / N) * H);
      path.closePath();
      const g = ctx.createLinearGradient(cx - maxR, 0, cx + maxR, 0);
      g.addColorStop(0, shade(color, -0.6)); g.addColorStop(0.3, shade(color, 0.2));
      g.addColorStop(0.58, color); g.addColorStop(1, shade(color, -0.65));
      ctx.fillStyle = g; ctx.fill(path);

      // вращающиеся канавки круга
      ctx.save(); ctx.clip(path);
      for (let kk = 0; kk < 16; kk++) {
        const th = t * 0.7 + (kk * Math.PI * 2) / 16;
        const c = Math.cos(th);
        if (c <= 0) continue;
        ctx.beginPath();
        for (let k = 0; k <= N; k++) {
          const x = cx + Math.sin(th) * R[k], y = top + (k / N) * H;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(0,0,0,${0.16 * c})`; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.restore();

      // горлышко
      ctx.fillStyle = shade(color, -0.5);
      ctx.beginPath(); ctx.ellipse(cx, top, R[0], Math.max(R[0] * 0.16, 4), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(color, -0.75);
      ctx.beginPath(); ctx.ellipse(cx, top, R[0] * 0.82, Math.max(R[0] * 0.1, 3), 0, 0, Math.PI * 2); ctx.fill();

      // ручки управления
      for (let i = 0; i < s.length; i++) {
        const hx = cx + s[i] * maxR, hy = top + (i / (s.length - 1)) * H;
        const active = i === drag || i === hover;
        ctx.beginPath(); ctx.arc(hx, hy, active ? 9 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? "#D9773A" : "#EDE6DA"; ctx.fill();
        ctx.strokeStyle = "#14110F"; ctx.lineWidth = 2; ctx.stroke();
      }

      // размеры
      ctx.strokeStyle = "rgba(168,157,142,.6)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      const dx = cx - maxR - 36;
      ctx.beginPath(); ctx.moveTo(dx, top); ctx.lineTo(dx, top + H); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#A89D8E"; ctx.font = "500 12px Manrope, sans-serif";
      ctx.save(); ctx.translate(dx - 8, top + H / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center";
      ctx.fillText(`${HEIGHT_CM} см`, 0, 0); ctx.restore();

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    if (reduce) {
      const unsub = useUi.subscribe(() => draw(0));
      draw(0);
      return () => { unsub(); window.removeEventListener("resize", resize); };
    }
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <section id="top" className="relative min-h-[100svh] overflow-hidden pt-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,#2d231c_0%,#14110F_62%)]" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" style={{ touchAction: "pan-y" }} aria-label="Интерактивная ваза: тяните белые точки, чтобы изменить форму" role="img" />

      <div className="container-x pointer-events-none relative flex min-h-[calc(100svh-6rem)] flex-col justify-end pb-12 lg:justify-center lg:pb-0">
        <div className="pointer-events-auto max-w-xl">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="h-display text-[clamp(2.8rem,7vw,5.8rem)]">
            Керамика, в которой видны руки
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-5 max-w-md text-lg leading-relaxed text-dust">
            Посуда и вазы, которые мы лепим на круге и дважды обжигаем. Измените форму справа и закажите вазу такой, какая она получилась.
          </motion.p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#catalog" className="btn btn-primary">Смотреть каталог</a>
            <a href="#workshops" className="btn btn-ghost">Записаться на занятие</a>
          </div>
        </div>

        <div className="pointer-events-auto mt-8 w-full max-w-sm rounded-2xl border border-edge bg-kiln/80 p-5 backdrop-blur lg:absolute lg:bottom-10 lg:right-0 lg:mt-0">
          <p className="text-sm text-dust">Ваза по вашей форме</p>
          <p className="mt-1 font-display text-2xl">{HEIGHT_CM} см, диаметр {diam} см</p>
          <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Глазурь">
            {glazes.map((g) => (
              <button key={g.id} role="radio" aria-checked={glazeId === g.id} aria-label={g.name} title={g.name} onClick={() => setGlaze(g.id)}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${glazeId === g.id ? "scale-110 border-bone" : "border-transparent"}`} style={{ background: g.color }} />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="font-display text-2xl">{fmt(price)} ₽</span>
            <button className="btn btn-primary !py-2.5" onClick={() => add({ id: "custom", glaze: glazeId, custom: { profile: [...shape], price, label: `${diam}-${shape.map((v) => Math.round(v * 10)).join("")}` } })}>
              <ShoppingBag size={16} /> В корзину
            </button>
          </div>
          <p className="mt-3 text-xs text-dust">Изготовление 3–4 недели.</p>
        </div>
      </div>
    </section>
  );
}
