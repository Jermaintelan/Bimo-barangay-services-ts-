import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Facebook, Mail, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { getServerTranslator } from "@/lib/server-i18n";

const contactOptions = [
  {
    title: "Email the barangay",
    detail: "Send a question or service inquiry to our office.",
    action: "jermaintelan12@gmail.com",
    href: "mailto:jermaintelan12@gmail.com?subject=Barangay%20Service%20Inquiry",
    icon: Mail,
  },
  {
    title: "Facebook page",
    detail: "Follow public announcements or send us a message.",
    action: "Visit our Facebook page",
    href: "https://www.facebook.com/profile.php?id=61553760960693",
    icon: Facebook,
  },
];

export default async function ContactPage() {
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell min-h-[calc(100vh-13rem)] py-12 md:py-20">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Barangay San Rafael I")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">{t("Contact the barangay")}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-600 sm:text-base">
            {t("Need assistance with a service or have a concern? Reach the office through one of these official contact channels.")}
          </p>
        </div>

        <div className="mt-9 grid max-w-4xl gap-4 sm:grid-cols-2">
          {contactOptions.map((option) => {
            const Icon = option.icon;
            return (
              <a
                key={option.title}
                href={option.href}
                target={option.href.startsWith("https:") ? "_blank" : undefined}
                rel={option.href.startsWith("https:") ? "noreferrer" : undefined}
                className="group flex min-h-48 flex-col rounded-lg border bg-white p-6 transition hover:border-neutral-400 hover:shadow-soft"
              >
                <span className="grid size-11 place-items-center rounded-md bg-neutral-100 text-neutral-800"><Icon size={20} /></span>
                <span className="mt-5 text-lg font-semibold text-neutral-950">{t(option.title)}</span>
                <span className="mt-2 text-sm leading-6 text-neutral-600">{t(option.detail)}</span>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-neutral-900">
                  {t(option.action)}<ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2 text-sm text-neutral-600"><MapPin size={17} /> {t("San Jose del Monte, Bulacan")}</p>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-800 hover:text-neutral-950">
            <ArrowLeft size={16} /> {t("Back to home")}
          </Link>
        </div>
      </main>
      <footer className="border-t bg-white">
        <div className="page-shell py-6 text-xs text-neutral-500">© {new Date().getFullYear()} {t("Barangay San Rafael I")}</div>
      </footer>
    </>
  );
}