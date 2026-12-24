"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiSettings } from "@/components/ui-settings-provider";

export function PaymentReceiptActions({ canPrint }: { canPrint: boolean }) {
  const { t } = useUiSettings();
  return (
    <div className="receipt-actions mt-6 flex flex-col-reverse justify-center gap-3 sm:flex-row">
      <Button variant={canPrint ? "outline" : "default"} asChild>
        <Link href="/dashboard"><ArrowLeft size={16} /> {t("Back to Dashboard")}</Link>
      </Button>
      {canPrint && (
        <Button onClick={() => window.print()}>
          <Printer size={16} /> {t("Print / Download Receipt")}
        </Button>
      )}
    </div>
  );
}
