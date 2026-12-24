"use client";

import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useUiSettings } from "@/components/ui-settings-provider";

export function MobileNavigation({ isResident }: { isResident: boolean }) {
  const { t } = useUiSettings();
  const links = [
    { label: t("Services"), href: "/#services" },
    { label: t("Announcements"), href: "/#announcements" },
    { label: t("About"), href: "/#about" },
    { label: t("Contact"), href: "/contact" },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="md:hidden"
          aria-label={t("Open navigation menu")}
        >
          <Menu size={19} />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm gap-4 p-5 sm:p-6">
        <DialogHeader className="pr-7">
          <DialogTitle>{t("Main navigation")}</DialogTitle>
        </DialogHeader>
        <nav aria-label={t("Main navigation")} className="grid gap-1">
          {links.map((link) => (
            <DialogClose asChild key={link.href}>
              <Link
                href={link.href}
                className="flex min-h-12 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground"
              >
                {link.label}
                <ArrowRight size={16} className="text-muted-foreground" />
              </Link>
            </DialogClose>
          ))}
        </nav>
        <div className="grid gap-2 border-t pt-4">
          {isResident ? (
            <DialogClose asChild>
              <Link
                href="/dashboard"
                className="flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {t("Resident dashboard")}
              </Link>
            </DialogClose>
          ) : (
            <>
              <DialogClose asChild>
                <Link
                  href="/login"
                  className="flex min-h-11 w-full items-center justify-center rounded-lg border border-input bg-background px-4 text-sm font-semibold transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {t("Sign in")}
                </Link>
              </DialogClose>
              <DialogClose asChild>
                <Link
                  href="/register"
                  className="flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {t("Create an account")}
                </Link>
              </DialogClose>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
