import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ОБЖИГ — керамическая студия: посуда, вазы и мастер-классы",
  description: "Керамика ручной работы: вазы, посуда и предметы для дома. Мастер-классы на гончарном круге для начинающих.",
};
export const viewport: Viewport = { themeColor: "#14110F", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
