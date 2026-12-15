import { producto } from "@/content/producto";

export default function Home() {
  const { principal, secundario } = producto.colores;
  const degradado = `linear-gradient(90deg, ${principal}, ${secundario})`;

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-hidden"
    >
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-xl font-bold tracking-tight">{producto.nombre}</span>
        <a
          href="#como-funciona"
          className="rounded-full border border-border px-5 py-2 text-sm font-semibold text-muted transition hover:text-foreground"
        >
          Cómo funciona
        </a>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6">
        {/* Portada */}
        <section className="flex flex-col items-start gap-8 py-20 md:py-28">
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            {producto.titulo}
          </h1>
          <p className="max-w-2xl text-lg text-muted md:text-xl">{producto.subtitulo}</p>
          <a
            href="#como-funciona"
            className="rounded-full px-8 py-4 text-lg font-bold text-white shadow-lg transition hover:scale-[1.03]"
            style={{ background: degradado }}
          >
            {producto.botonPrincipal}
          </a>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="py-16">
          <h2 className="mb-10 text-3xl font-bold md:text-4xl">Cómo funciona</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {producto.pasos.map((paso, i) => (
              <div key={paso.titulo} className="rounded-2xl border border-border bg-card p-7">
                <span
                  className="mb-5 flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white"
                  style={{ background: degradado }}
                >
                  {i + 1}
                </span>
                <h3 className="mb-2 text-xl font-semibold">{paso.titulo}</h3>
                <p className="text-muted">{paso.texto}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Beneficios */}
        <section className="py-16">
          <h2 className="mb-10 text-3xl font-bold md:text-4xl">Por qué usarlo</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {producto.beneficios.map((b) => (
              <div key={b.titulo} className="rounded-2xl border border-border bg-card p-7">
                <h3 className="mb-2 text-xl font-semibold">{b.titulo}</h3>
                <p className="text-muted">{b.texto}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between border-t border-border px-6 py-8 text-sm text-muted">
        <span>
          © 2026 {producto.nombre}
        </span>
        <span>Hecho en NEXT</span>
      </footer>
    </div>
  );
}
