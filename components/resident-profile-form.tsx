"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUiSettings } from "@/components/ui-settings-provider";

export type ResidentProfileValues = {
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  birthplace: string;
  gender: string;
  civilStatus: string;
  nationality: string;
  religion: string;
  streetAddress: string;
  barangay: string;
  city: string;
  province: string;
  zipCode: string;
  homePhone: string;
  mobilePhone: string;
  employmentStatus: "unemployed" | "student" | "employed";
  occupation: string;
};

type TextProfileField = Exclude<keyof ResidentProfileValues, "employmentStatus">;

const personalFields: { name: TextProfileField; label: string; required?: boolean }[] = [
  { name: "firstName", label: "First name", required: true },
  { name: "middleName", label: "Middle name" },
  { name: "lastName", label: "Last name", required: true },
  { name: "suffix", label: "Suffix" },
  { name: "birthplace", label: "Place of birth" },
  { name: "gender", label: "Gender", required: true },
  { name: "civilStatus", label: "Civil status", required: true },
  { name: "nationality", label: "Nationality", required: true },
  { name: "religion", label: "Religion" },
];

const addressFields: { name: TextProfileField; label: string; required?: boolean; autoComplete?: string }[] = [
  { name: "streetAddress", label: "House number and street", required: true, autoComplete: "address-line1" },
  { name: "barangay", label: "Barangay", required: true, autoComplete: "address-level3" },
  { name: "city", label: "City or municipality", required: true, autoComplete: "address-level2" },
  { name: "province", label: "Province", required: true, autoComplete: "address-level1" },
  { name: "zipCode", label: "Postal code", autoComplete: "postal-code" },
  { name: "homePhone", label: "Home phone", autoComplete: "tel" },
  { name: "mobilePhone", label: "Mobile number", required: true, autoComplete: "tel-national" },
];

function TextField({
  name,
  label,
  value,
  onChange,
  required = false,
  autoComplete,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  autoComplete?: string;
}) {
  const { t } = useUiSettings();
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">
        {t(label)}{required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}
      </span>
      <Input
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        required={required}
      />
    </label>
  );
}

export function ResidentProfileForm({
  email,
  initialProfile,
}: {
  email: string;
  initialProfile: ResidentProfileValues;
}) {
  const { t } = useUiSettings();
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function updateTextField(name: TextProfileField, value: string) {
    setProfile((current) => ({ ...current, [name]: value }));
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Your profile could not be saved. Please try again.";
        throw new Error(message);
      }

      setFeedback({ type: "success", message: "Your profile was updated." });
      router.refresh();
    } catch (error) {
      console.error("Could not save the resident profile.", error);
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Your profile could not be saved. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveProfile} className="space-y-5">
      <Card className="border-slate-200">
        <CardHeader className="border-b">
          <CardTitle>{t("Personal information")}</CardTitle>
          <p className="text-sm text-slate-500">{t("Update your name and personal details.")}</p>
        </CardHeader>
        <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
          {personalFields.map((field) => (
            <TextField
              key={field.name}
              {...field}
              value={profile[field.name]}
              onChange={(value) => updateTextField(field.name, value)}
            />
          ))}
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">{t("Login email")}</span>
            <Input type="email" value={email} readOnly aria-describedby="profile-email-note" />
            <span id="profile-email-note" className="block text-xs text-slate-500">{t("Contact the barangay if your login email needs correction.")}</span>
          </label>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader className="border-b">
          <CardTitle>{t("Contact and address")}</CardTitle>
          <p className="text-sm text-slate-500">{t("Provide current contact information for service updates.")}</p>
        </CardHeader>
        <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
          {addressFields.map((field) => (
            <TextField
              key={field.name}
              {...field}
              value={profile[field.name]}
              onChange={(value) => updateTextField(field.name, value)}
            />
          ))}
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader className="border-b">
          <CardTitle>{t("Employment")}</CardTitle>
          <p className="text-sm text-slate-500">{t("Keep your employment details current.")}</p>
        </CardHeader>
        <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">{t("Employment status")}</span>
            <select
              className="flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={profile.employmentStatus}
              onChange={(event) => setProfile((current) => ({
                ...current,
                employmentStatus: event.target.value as ResidentProfileValues["employmentStatus"],
              }))}
            >
              <option value="unemployed">{t("Unemployed")}</option>
              <option value="student">{t("Student")}</option>
              <option value="employed">{t("Employed")}</option>
            </select>
          </label>
          {profile.employmentStatus === "employed" && (
            <TextField
              name="occupation"
              label="Occupation"
              value={profile.occupation}
              onChange={(value) => updateTextField("occupation", value)}
              required
            />
          )}
        </CardContent>
      </Card>

      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 text-sm ${feedback.type === "error" ? "text-rose-700" : "text-emerald-700"}`}
        >
          {feedback.type === "success" && <CheckCircle2 size={17} />}
          {t(feedback.message)}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="min-w-36">
          {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          {saving ? t("Saving…") : t("Save profile")}
        </Button>
      </div>
    </form>
  );
}
