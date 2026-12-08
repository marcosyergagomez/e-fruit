/**
 * Storefront footer with demo hours / delivery zone. Callers: shop layout, home.
 * User: "Aplica correcciones TODO esto" — SiteFooter with demo copy.
 */
import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[color:var(--muted)]/20 bg-white/40">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 text-sm sm:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-base tracking-tight">
            e-fruit
          </p>
          <p className="mt-2 text-[color:var(--muted)]">Demo portfolio · pago simulado</p>
        </div>
        <div>
          <p className="font-medium">Horario (demo)</p>
          <p className="mt-2 text-[color:var(--muted)]">
            Lun–Sáb 9:00–14:00 y 17:00–20:30
            <br />
            Dom 10:00–14:00
          </p>
        </div>
        <div>
          <p className="font-medium">Entrega</p>
          <p className="mt-2 text-[color:var(--muted)]">
            Zona demo: centro y barrios próximos.
            <br />
            Franja ficticia: mañana o tarde.
          </p>
          <Link
            href="/catalog"
            className="mt-3 inline-block text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            Ver catálogo
          </Link>
        </div>
      </div>
    </footer>
  );
}
