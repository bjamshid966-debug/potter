import { useId } from "react";
import { shade } from "@/lib/data";

function curve(pts: number[][]) {
  let d = "";
  for (let i = 1; i < pts.length - 1; i++) {
    const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += `Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)} `;
  }
  const l = pts[pts.length - 1];
  return d + `L${l[0].toFixed(1)},${l[1].toFixed(1)} `;
}

export default function Silhouette({ profile, aspect, color, label }: { profile: number[]; aspect: number; color: string; label?: string }) {
  const uid = useId().replace(/:/g, "");
  const W = 200, H = Math.max(W * aspect, 70), cx = W / 2, maxR = W / 2 - 14;
  const top = 14, bottom = H - 8;
  const R = profile.map((r, i) => [cx + r * maxR, top + (i / (profile.length - 1)) * (bottom - top)]);
  const L = profile.map((r, i) => [cx - r * maxR, top + (i / (profile.length - 1)) * (bottom - top)]);
  const Lrev = [...L].reverse();
  const d = `M${L[0][0]},${L[0][1]} L${R[0][0]},${R[0][1]} ${curve(R)} L${Lrev[0][0]},${Lrev[0][1]} ${curve(Lrev)} Z`;
  const rimR = profile[0] * maxR;
  return (
    <svg viewBox={`0 0 ${W} ${H + 12}`} className="h-full w-full" role="img" aria-label={label ?? "Изделие"}>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor={shade(color, -0.55)} />
          <stop offset="0.32" stopColor={shade(color, 0.18)} />
          <stop offset="0.6" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.6)} />
        </linearGradient>
      </defs>
      <ellipse cx={cx} cy={H + 2} rx={profile[profile.length - 1] * maxR * 1.1} ry="5" fill="#000" opacity=".35" />
      <path d={d} fill={`url(#g${uid})`} />
      <ellipse cx={cx} cy={top} rx={rimR} ry={Math.max(rimR * 0.16, 3)} fill={shade(color, -0.45)} />
      <ellipse cx={cx} cy={top} rx={rimR * 0.82} ry={Math.max(rimR * 0.11, 2)} fill={shade(color, -0.7)} opacity=".8" />
    </svg>
  );
}
