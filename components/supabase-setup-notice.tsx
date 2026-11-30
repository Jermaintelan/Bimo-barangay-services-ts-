import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function SupabaseSetupNotice() {
  return (
    <Card className="mt-7 border-amber-200 bg-amber-50">
      <CardContent className="flex items-start gap-3 p-5 text-amber-950">
        <AlertCircle className="mt-0.5 shrink-0" size={19} />
        <div>
          <h2 className="text-sm font-bold">Connect your Supabase project to continue</h2>
          <p className="mt-1 text-sm leading-6">
            Add the project URL, anon key, and service-role key from your Supabase project to <code>.env.local</code>, then restart the Next.js server.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
