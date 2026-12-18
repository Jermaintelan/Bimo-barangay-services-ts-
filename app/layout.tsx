import type { Metadata } from "next";
import { cookies } from "next/headers";
import { UiSettingsProvider } from "@/components/ui-settings-provider";
import { normalizeLocale, normalizeTheme, translate } from "@/lib/i18n";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("site-locale")?.value);
  return {
    title: translate("Barangay San Rafael I | Online Services", locale),
    description: translate(
      "Access barangay services online: request documents, follow community announcements, and stay informed about your applications.",
      locale,
    ),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("site-locale")?.value);
  const theme = normalizeTheme(cookieStore.get("site-theme")?.value);

  return (
    <html lang={locale === "fil" ? "fil" : "en"} data-theme={theme}>
      <body>
        <UiSettingsProvider initialLocale={locale} initialTheme={theme}>
          {children}
        </UiSettingsProvider>
      </body>
    </html>
  );
}
