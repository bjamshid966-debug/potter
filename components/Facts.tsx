const facts = [
  { n: "2 обжига", l: "каждое изделие проходит при 960 и 1 250 °C" },
  { n: "0 свинца", l: "глазури без свинца и кадмия, безопасны для еды" },
  { n: "6 недель", l: "от куска глины до вашей полки в среднем" },
  { n: "8 мест", l: "в группе на мастер-классе, у каждого свой круг" },
];

export default function Facts() {
  return (
    <section className="border-y border-edge bg-clay" aria-label="Коротко о студии">
      <div className="container-x grid grid-cols-2 gap-y-8 py-12 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.n} className="pr-6">
            <div className="h-display text-4xl text-celadon md:text-5xl">{f.n}</div>
            <p className="mt-2 max-w-[15rem] text-sm leading-relaxed text-dust">{f.l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
