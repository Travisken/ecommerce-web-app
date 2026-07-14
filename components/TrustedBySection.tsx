export default function TrustedBySection() {
  const brands = ["VOGUE", "ELLE", "GQ", "HARPER'S", "WSJ", "MONOCLE"];

  return (
    <section className="border-y border-line bg-white py-10">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-ink/40 mb-6">
          As featured in
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
          {brands.map((brand) => (
            <span
              key={brand}
              className="font-display text-xl md:text-2xl text-ink/25 tracking-wide select-none"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
