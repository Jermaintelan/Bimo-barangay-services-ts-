"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe2, LogOut, Moon, Settings2, Sun, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useUiSettings } from "@/components/ui-settings-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function SettingsPopover({
  profileHref,
  logoutEndpoint = "/api/auth/logout",
  logoutRedirect = "/",
  onLogout,
  showLogout = true,
}: {
  profileHref?: string;
  logoutEndpoint?: string;
  logoutRedirect?: string;
  onLogout?: () => Promise<void>;
  showLogout?: boolean;
}) {
  const { locale, theme, setLocale, setTheme, t } = useUiSettings();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !panelRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function logOut() {
    setBusy(true);
    setError("");
    try {
      if (onLogout) {
        await onLogout();
        return;
      }
      const response = await fetch(logoutEndpoint, { method: "POST" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Sign out failed.");
      }
      router.push(logoutRedirect);
      router.refresh();
    } catch (logoutError) {
      console.error("Could not sign out.", logoutError);
      setError(logoutError instanceof Error ? logoutError.message : "Sign out failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="relative" ref={panelRef}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-10 gap-2 px-3"
        aria-label={t("Open settings")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Settings2 size={17} />
        <span className="hidden sm:inline">{t("Settings")}</span>
      </Button>
      {open && (
        <Card
          aria-label={t("Interface settings")}
          className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-[min(21rem,calc(100vw-2rem))] rounded-xl bg-card text-card-foreground shadow-xl"
          role="dialog"
        >
          <CardContent className="p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold">{t("Settings")}</h2>
            <Button type="button" variant="ghost" size="icon" aria-label={t("Close dialog")} onClick={() => setOpen(false)} className="h-8 w-8">×</Button>
          </div>
          {profileHref && (
            <Link
              href={profileHref}
              onClick={() => setOpen(false)}
              className="mt-3 flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm font-semibold hover:bg-muted hover:text-foreground"
            >
              <UserRound size={17} />
              {t("My profile")}
            </Link>
          )}
          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Globe2 size={15} /> {t("Language")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["en", "fil"] as const).map((option) => (
                <Button
                  type="button"
                  key={option}
                  aria-pressed={locale === option}
                  onClick={() => setLocale(option)}
                  variant={locale === option ? "default" : "outline"}
                  className="min-h-10"
                >
                  {t(option === "en" ? "English" : "Filipino")}
                </Button>
              ))}
            </div>
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">{t("Theme")}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                aria-pressed={theme === "light"}
                onClick={() => setTheme("light")}
                variant={theme === "light" ? "default" : "outline"}
                className="min-h-10 px-2"
              >
                <Sun size={16} /> {t("Light mode")}
              </Button>
              <Button
                type="button"
                aria-pressed={theme === "dark"}
                onClick={() => setTheme("dark")}
                variant={theme === "dark" ? "default" : "outline"}
                className="min-h-10 px-2"
              >
                <Moon size={16} /> {t("Dark mode")}
              </Button>
            </div>
          </div>
          {showLogout && <div className="mt-4 border-t border-slate-200 pt-4">
            {error && <p role="status" className="mb-2 text-xs text-rose-700">{t(error)}</p>}
            <Button
              type="button"
              onClick={logOut}
              disabled={busy}
              variant="destructive"
              className="min-h-10 w-full"
            >
              <LogOut size={16} /> {busy ? t("Signing out…") : t("Log out")}
            </Button>
          </div>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
