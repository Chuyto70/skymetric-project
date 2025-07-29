import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full border-t bg-primary text-white px-6">
      <div className="container flex flex-col items-center justify-between gap-4 py-6 md:h-16 md:flex-row md:py-0">
        <p className="text-center text-sm leading-loose md:text-left">
          © {new Date().getFullYear()} Skymetrics. Todos los derechos reservados.
        </p>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/terms"
            className="transition-colors hover:text-foreground"
          >
            Términos y Condiciones
          </Link>
          <Link
            href="/privacy"
            className="transition-colors hover:text-foreground"
          >
            Política de Privacidad
          </Link>
        </nav>
      </div>
    </footer>
  );
}