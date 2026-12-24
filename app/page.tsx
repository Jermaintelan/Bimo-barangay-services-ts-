import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  FileCheck2,
  FileText,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import hallPhoto from "@/images/hall.webp";
import { Announcements } from "@/components/announcements";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentResidentSummary, residentDisplayName } from "@/lib/resident-profile";
import { getServerTranslator } from "@/lib/server-i18n";

export const dynamic = "force-dynamic";

const services = [
  {
    icon: FileText,
    title: "Request a document",
    description: "Apply for barangay clearances, certificates, and permits from home.",
    href: "/services",
    action: "Browse documents",
    iconClass: "bg-neutral-100 text-neutral-800",
  },
  {
    icon: FileCheck2,
    title: "Track an application",
    description: "See the latest progress on a request with your tracking reference.",
    href: "/track",
    action: "Track a request",
    iconClass: "bg-neutral-100 text-neutral-800",
  },
  {
    icon: UserRoundCheck,
    title: "Resident account",
    description: "Manage your profile and keep your barangay service requests together.",
    href: "/register",
    action: "Create an account",
    iconClass: "bg-neutral-100 text-neutral-800",
  },
];

export default async function HomePage() {
  const { t } = await getServerTranslator();
  const resident = await getCurrentResidentSummary();
  const residentName = resident ? residentDisplayName(resident) : "";

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative isolate flex min-h-[490px] items-center overflow-hidden bg-neutral-950 text-white md:min-h-[550px]">
          <Image src={hallPhoto} alt={t("Barangay San Rafael I hall")} fill priority sizes="100vw" className="-z-20 object-cover grayscale" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
          <div className="page-shell w-full py-16 md:py-20">
            <div className="max-w-3xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[.16em] text-white/75">
                {resident ? t("Resident portal") : t("Resident services portal | San Jose del Monte, Bulacan")}
              </p>
              <h1 className="max-w-2xl text-3xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
                {resident ? t("Good day, {name}", { name: residentName }) : t("Barangay San Rafael I")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                {resident
                  ? t("Welcome back. Access barangay services, review community updates, and manage your resident profile.")
                  : t("Local services, made simpler. Request documents, follow community updates, and keep track of applications online.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-white text-neutral-950 hover:bg-muted hover:text-foreground">
                  <Link href="/services">{t(resident ? "Request a document" : "Explore services")} <ArrowRight size={18} /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/40 bg-black/20 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/track">{t("Track a request")}</Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-white/80">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={16} /> {t("Secure resident accounts")}</span>
                <span className="inline-flex items-center gap-2"><Clock3 size={16} /> {t("Track requests anytime")}</span>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="section-anchor page-shell py-16 md:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Online services")}</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("How can we help you today?")}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{t("Start with a service below. You can securely follow your request whenever you need.")}</p>
            </div>
            <Link href="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              {t("View all services")} <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              const isResidentAccount = service.title === "Resident account";
              return (
                <Card key={service.title} className="border-slate-200 transition hover:-translate-y-1 hover:shadow-soft">
                  <CardContent className="p-6">
                    <span className={`grid size-12 place-items-center rounded-xl ${service.iconClass}`}><Icon size={22} /></span>
                    <h3 className="mt-5 text-lg font-bold text-slate-950">
                      {t(isResidentAccount && resident ? "Your resident profile" : service.title)}
                    </h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">
                      {isResidentAccount && resident
                        ? t("Review and update your contact details and personal information.")
                        : t(service.description)}
                    </p>
                    <Link href={isResidentAccount && resident ? "/profile" : service.href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                      {t(isResidentAccount && resident ? "Edit your profile" : service.action)} <ArrowRight size={16} />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="announcements" className="section-anchor border-y bg-white py-16 md:py-20">
          <div className="page-shell">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("From the barangay")}</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Community updates")}</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{t("Important announcements and service notices from your local government.")}</p>
              </div>
              <Link href="/announcements" className="hidden items-center gap-2 text-sm font-semibold text-primary hover:underline sm:flex">
                {t("All announcements")} <ArrowRight size={16} />
              </Link>
            </div>
            <Announcements />
          </div>
        </section>

        <section id="about" className="section-anchor page-shell py-16 md:py-20">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("About the barangay")}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Serving the residents of San Rafael I.")}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              {t("The Barangay San Rafael I online portal helps residents access local services and stay informed. Visit the Barangay Hall or follow the official Facebook page for community announcements.")}
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
            <Card className="overflow-hidden border-slate-200">
              <div className="aspect-[16/10] min-h-64 bg-slate-100">
                <iframe
                  title={t("Map to Barangay Hall San Rafael I, San Jose del Monte")}
                  src="https://maps.google.com/maps?q=Barangay%20Hall%20San%20Rafael%20I%2C%20San%20Jose%20del%20Monte%2C%20Bulacan%203023&z=15&output=embed"
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="flex h-full flex-col p-6 md:p-8">
                <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Barangay Hall")}</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-950">{t("Visit or follow us")}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {t("Barangay Hall, San Rafael I, San Jose del Monte, Bulacan 3023, Philippines")}
                </p>
                <Button asChild variant="outline" className="mt-6 w-fit">
                  <a
                    href="https://www.facebook.com/profile.php?id=61553760960693"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("Official Facebook page")} <ArrowUpRight size={16} />
                  </a>
                </Button>
                <div className="mt-auto pt-8">
                  <Button asChild className="w-full sm:w-fit">
                    <Link href={resident ? "/profile" : "/register"}>
                      {t(resident ? "Edit your profile" : "Create a resident account")} <ArrowRight size={16} />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <footer id="contact" className="border-t bg-white">
        <div className="page-shell flex flex-col gap-3 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Barangay San Rafael I · San Jose del Monte, Bulacan</p>
          <div className="flex gap-5">
            <Link className="font-semibold text-slate-700 hover:text-primary" href="/contact">{t("Contact")}</Link>
            <a className="font-semibold text-slate-700 hover:text-primary" href="https://maps.google.com/?q=Barangay+San+Rafael+I+San+Jose+del+Monte+Bulacan">{t("Find Barangay San Rafael I")}</a>
          </div>
        </div>
      </footer>
    </>
  );
}
