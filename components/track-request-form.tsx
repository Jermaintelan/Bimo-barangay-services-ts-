"use client";

import { useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface TrackedRequest {
  referenceNo: string;
  documentName: string;
  purpose: string;
  copies: number;
  feeAmount: number;
  paymentStatus: string;
  status: string;
  pickupDate: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800",
  processing: "bg-blue-50 text-blue-800",
  ready_for_pickup: "bg-emerald-50 text-emerald-800",
  picked_up: "bg-slate-100 text-slate-700",
  completed: "bg-slate-100 text-slate-700",
  rejected: "bg-rose-50 text-rose-800",
  cancelled: "bg-slate-100 text-slate-700",
};

export function TrackRequestForm({ initialReference }: { initialReference: string }) {
  const [referenceNo, setReferenceNo] = useState(initialReference);
  const [email, setEmail] = useState("");
  const [request, setRequest] = useState<TrackedRequest | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setRequest(null);
    setMessage("");
    try {
      const response = await fetch("/api/requests/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceNo, email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Request status could not be loaded.");
      setRequest(result.request);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request status could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-7 space-y-5">
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-white">
          <CardTitle className="text-lg">Find your request</CardTitle>
          <p className="text-sm text-slate-500">Your email is used to confirm that you own this request.</p>
        </CardHeader>
        <CardContent className="p-5 md:p-7">
          <form onSubmit={submit} className="space-y-4">
            <label className="block space-y-1.5"><span className="text-sm font-medium text-slate-700">Tracking reference</span><Input required value={referenceNo} onChange={(event) => setReferenceNo(event.target.value)} placeholder="REQ-2026-ABC123" autoCapitalize="characters" /></label>
            <label className="block space-y-1.5"><span className="text-sm font-medium text-slate-700">Resident email address</span><Input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
            <Button type="submit" disabled={busy}>{busy ? "Checking…" : <><Search size={16} /> Check request status</>}</Button>
          </form>
          {message && <p role="status" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{message}</p>}
        </CardContent>
      </Card>

      {request && (
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-white">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Request reference</p><CardTitle className="mt-1 font-mono text-lg">{request.referenceNo}</CardTitle></div>
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[request.status] || "bg-slate-100 text-slate-700"}`}>{request.status.replaceAll("_", " ")}</span>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 p-5 sm:grid-cols-2 md:p-7">
            <div><p className="text-xs text-slate-500">Document</p><p className="mt-1 text-sm font-semibold text-slate-900">{request.documentName.replaceAll("-", " ")}</p></div>
            <div><p className="text-xs text-slate-500">Purpose</p><p className="mt-1 text-sm font-semibold text-slate-900">{request.purpose}</p></div>
            <div><p className="text-xs text-slate-500">Copies and fee</p><p className="mt-1 text-sm font-semibold text-slate-900">{request.copies} · ₱{Number(request.feeAmount).toFixed(2)} ({request.paymentStatus})</p></div>
            <div><p className="text-xs text-slate-500">Submitted</p><p className="mt-1 text-sm font-semibold text-slate-900">{new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(request.createdAt))}</p></div>
            {request.pickupDate && <div><p className="text-xs text-slate-500">Pickup date</p><p className="mt-1 text-sm font-semibold text-slate-900">{new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(request.pickupDate))}</p></div>}
            {request.remarks && <div className="sm:col-span-2"><p className="text-xs text-slate-500">Barangay update</p><p className="mt-1 text-sm text-slate-800">{request.remarks}</p></div>}
          </CardContent>
          <div className="flex items-center gap-2 border-t px-5 py-3 text-xs text-slate-500"><ShieldCheck size={14} /> Request details are only shown after confirming the resident email.</div>
        </Card>
      )}
    </div>
  );
}
