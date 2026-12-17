import Link from "next/link";
import { ArrowUpRight, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-xl">
      <div className="page-shell flex h-[4.5rem] items-center justify-between gap-5">
        <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="Barangay San Rafael I home">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Landmark size={21} strokeWidth={2} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-950">Barangay San Rafael I</span>
            <span className="block text-[11px] font-medium text-slate-500">Resident services portal</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/#services">Services</Link>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/#announcements">Announcements</Link>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/#about">About</Link>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/contact">Contact</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:block" href="/login">Sign in</Link>
          <Button size="sm" asChild className="h-10 px-4">
            <Link href="/register">Get started <ArrowUpRight size={16} /></Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
