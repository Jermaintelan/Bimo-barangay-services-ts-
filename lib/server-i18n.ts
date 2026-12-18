import { cookies } from "next/headers";
import { normalizeLocale, type TranslationValues, translate } from "@/lib/i18n";

export async function getServerTranslator() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("site-locale")?.value);
  return { locale, t: (text: string, values?: TranslationValues) => translate(text, locale, values) };
}
