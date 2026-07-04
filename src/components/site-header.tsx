import Link from "next/link";
import { cn } from "@/lib/utils";

export function SiteHeader({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "w-full border-b border-border/60 bg-background/80 backdrop-blur",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
        <Link href="/" className="group flex items-center gap-3">
          <span className="text-3xl leading-none" aria-hidden>
            🌊
          </span>
          <span className="flex flex-col">
            <span className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
              Baraza la Bahari
            </span>
            <span className="text-xs text-muted-foreground sm:text-sm">
              Bring your idea before the council of the sea.
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Submit
          </Link>
          <Link
            href="/leaderboard"
            className="rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Leaderboard
          </Link>
        </nav>
      </div>
    </header>
  );
}
