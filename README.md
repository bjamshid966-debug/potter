# ОБЖИГ — сайт керамической студии (Next.js + TypeScript)

Стек: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Zustand, Lucide React.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

- `lib/data.ts` — каталог, глазури, мастер-классы, FAQ
- `lib/store.ts` — Zustand: корзина (сохраняется в браузере), фильтры, форма вазы из hero
- `app/api/order/route.ts` — приём заказов и записей (добавьте отправку в CRM/Telegram)
- `components/Hero.tsx` — canvas-«гончарный круг» с перетаскиваемым профилем вазы
