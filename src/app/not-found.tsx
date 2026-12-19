import Link from "next/link";
import { Code2, FileQuestion, Home } from "lucide-react";
import { Navbar } from "@/components/ui/Navbar";
import { FooterTagline } from "@/components/ui/FooterTagline";
import { getMessages } from "@/i18n/server";

export default async function NotFound() {
  const { m } = await getMessages();

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-surface/90 backdrop-blur-md">
        <Navbar />
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <div className="w-full space-y-6 rounded-2xl border border-border bg-surface p-8 shadow-lg sm:p-10">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <FileQuestion className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              {m.errors.notFoundBadge}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {m.errors.notFoundTitle}
            </h1>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
              {m.errors.notFoundText}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Home className="h-4 w-4" />
              <span>{m.errors.backHome}</span>
            </Link>
            <Link
              href="/problems"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary/80"
            >
              <Code2 className="h-4 w-4 text-primary" />
              <span>{m.errors.browseProblems}</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-border bg-surface py-6 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6">
          <p>
            © {new Date().getFullYear()} TryFinally — <FooterTagline />
          </p>
        </div>
      </footer>
    </div>
  );
}
