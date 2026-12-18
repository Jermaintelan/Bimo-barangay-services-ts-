"use client";

import { Facebook, Mail, ShieldCheck } from "lucide-react";
import { useUiSettings } from "@/components/ui-settings-provider";

export function AccountRecoveryNote() {
  const { t } = useUiSettings();

  return (
    <aside className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
      <p className="flex items-start gap-2 font-semibold">
        <ShieldCheck className="mt-1 shrink-0" size={16} />
        {t("One resident identity and email address may be used for only one account.")}
      </p>
      <p className="mt-2">{t("If you already have an account, do not register again. Contact the barangay office for assistance.")}</p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
        <a className="inline-flex items-center gap-1.5 text-primary hover:underline" href="https://www.facebook.com/profile.php?id=61553760960693" target="_blank" rel="noreferrer">
          <Facebook size={15} /> {t("Facebook")}
        </a>
        <a className="inline-flex items-center gap-1.5 text-primary hover:underline" href="mailto:jermaintelan12@gmail.com?subject=Barangay%20Account%20Recovery">
          <Mail size={15} /> {t("Email")}
        </a>
      </div>
    </aside>
  );
}
