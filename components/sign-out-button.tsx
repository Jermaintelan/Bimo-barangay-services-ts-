"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function signOut() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Sign out failed.");
      }
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Could not sign out.", error);
      setMessage(error instanceof Error ? error.message : "Sign out failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {message && <span role="status" className="text-xs text-rose-700">{message}</span>}
      <Button type="button" variant="outline" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</Button>
    </div>
  );
}
