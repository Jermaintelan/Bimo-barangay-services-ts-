"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock3, FileText, LoaderCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUiSettings } from "@/components/ui-settings-provider";

interface DocumentService {
  id: number;
  code: string;
  name: string;
  category: string;
  fee_amount: number;
  is_free: boolean;
  processing_time: string;
  validity: string;
  description: string;
  requirements: string[];
}

export function ServiceCatalog() {
  const { t } = useUiSettings();
  const [services, setServices] = useState<DocumentService[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    fetch("/api/services")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Services could not be loaded.");
        setServices(result.services);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") {
    return <div className="mt-8 flex items-center justify-center gap-2 rounded-xl border bg-white py-12 text-sm text-slate-600"><LoaderCircle className="animate-spin" size={18} /> {t("Loading available documents…")}</div>;
  }
  if (status === "error") {
    return <p role="status" className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{t("Available document services could not be loaded. Check the Supabase setup and try again.")}</p>;
  }
  if (!services.length) return <p className="mt-8 rounded-xl border bg-white p-5 text-sm text-slate-600">{t("No document services are available right now.")}</p>;

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {services.map((service) => (
        <Card key={service.id} className="border-slate-200 bg-white">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/5 text-primary"><FileText size={20} /></span>
              <Badge className="bg-neutral-100 text-neutral-700">
                {service.is_free ? t("No fee") : `₱${Number(service.fee_amount).toFixed(2)}`}
              </Badge>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-neutral-600">{service.category}</p>
            <h2 className="mt-1 text-lg font-bold text-slate-950">{service.name}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Clock3 size={14} /> {service.processing_time}</span>
              <span>{t("Valid for")} {service.validity}</span>
            </div>
            <div className="mt-5 border-t pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">{t("What you may need")}</h3>
              <ul className="mt-2 space-y-1.5">
                {service.requirements.map((requirement) => <li key={requirement} className="text-xs leading-5 text-slate-600">• {requirement}</li>)}
              </ul>
            </div>
            <Button asChild className="mt-5 w-full">
              <Link href={`/services/request?document=${encodeURIComponent(service.code)}`}>{t("Request this document")} <ArrowRight size={16} /></Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
