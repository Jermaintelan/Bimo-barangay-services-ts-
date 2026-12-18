"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, Megaphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useUiSettings } from "@/components/ui-settings-provider";

interface Announcement {
  id: number;
  title: string;
  category: string;
  content: string;
  created_at: string;
}

export function Announcements() {
  const { t, locale } = useUiSettings();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    fetch("/api/announcements")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Updates could not be loaded.");
        if (active) {
          setAnnouncements(data.announcements);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {status === "loading" && [1, 2, 3].map((item) => (
        <div key={item} className="h-52 animate-pulse rounded-2xl border bg-white" aria-label={t("Loading announcement")} />
      ))}
      {status === "error" && (
        <p role="status" className="col-span-full rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {t("Community updates are temporarily unavailable. Please try again later.")}
        </p>
      )}
      {status === "ready" && announcements.length === 0 && (
        <p className="col-span-full rounded-xl border bg-white p-5 text-sm text-slate-600">{t("There are no current announcements.")}</p>
      )}
      {status === "ready" && announcements.map((item) => (
        <Card key={item.id} className="border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-soft">
          <CardContent className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <Badge className="bg-neutral-100 text-neutral-700">{item.category}</Badge>
              <Megaphone className="shrink-0 text-neutral-600" size={18} />
            </div>
            <h3 className="text-base font-bold leading-snug text-slate-900">{item.title}</h3>
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{item.content}</p>
            <div className="mt-5 flex items-center gap-2 border-t pt-4 text-xs font-medium text-slate-500">
              <CalendarDays size={15} />
              {new Intl.DateTimeFormat(locale === "fil" ? "fil-PH" : "en-PH", { dateStyle: "medium" }).format(new Date(item.created_at))}
              <ArrowUpRight className="ml-auto" size={15} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
