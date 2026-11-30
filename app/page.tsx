import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  Check,
  Clock3,
  FileCheck2,
  FileText,
  MapPin,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { Announcements } from "@/components/announcements";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const services = [
  {
    icon: FileText,
    title: "Request a document",
    description: "Apply for barangay clearances, certificates, and permits from home.",
    href: "/services",
    action: "Browse documents",
    iconClass: "bg-blue-50 text-blue-800",
  },
  {
    icon: FileCheck2,
    title: "Track an application",
    description: "See the latest progress on a request with your tracking reference.",
    href: "/track",
    action: "Track a request",
    iconClass: "bg-emerald-50 text-emerald-800",
  },
  {
    icon: UserRoundCheck,
    title: "Resident account",
    description: "Manage your profile and keep your barangay service requests together.",
    href: "/register",
    action: "Create an account",
    iconClass: "bg-amber-50 text-amber-800",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden bg-slate-950 text-white">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_30%,rgba(16,185,129,.23),transparent_35%),linear-gradient(115deg,#0f172a_18%,#132b46_100%)]" />
          <div className="page-shell grid min-h-[520px] items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-100">
                <span className="size-2 rounded-full bg-emerald-400" /> YOUR BARANGAY, WITH YOU
              </div>
              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                Local services, <span className="text-emerald-300">made simpler.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                Access trusted barangay services online. Request documents, follow community updates, and spend less time in line.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-emerald-400 text-slate-950 hover:bg-emerald-300">
                  <Link href="/services">Explore services <ArrowRight size={18} /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/track">Track a request</Link>
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-300" /> Secure resident accounts</span>
                <span className="inline-flex items-center gap-2"><Clock3 size={16} className="text-emerald-300" /> Track requests anytime</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="absolute -inset-6 rounded-[2rem] bg-emerald-400/10 blur-2xl" />
              <Card className="relative overflow-hidden border-white/15 bg-white text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b px-6 py-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[.13em] text-emerald-800">Resident portal</p>
                    <h2 className="mt-1 text-lg font-bold">Your services at a glance</h2>
                  </div>
                  <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><BellRing size={21} /></span>
                </div>
                <CardContent className="space-y-3 p-5">
                  {[
                    ["Request documents online", "Clearances, certificates & permits"],
                    ["Get status updates", "Know when your request is ready"],
                    ["Stay in the know", "Read official barangay announcements"],
                  ].map(([title, description]) => (
                    <div key={title} className="flex items-start gap-3 rounded-xl border bg-slate-50/80 p-4">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check size={14} /></span>
                      <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{description}</p></div>
                    </div>
                  ))}
                  <div className="rounded-xl bg-slate-900 px-4 py-4 text-white">
                    <div className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} className="text-emerald-300" /> Barangay San Rafael I</div>
                    <p className="mt-1 pl-6 text-xs text-slate-300">San Jose del Monte, Bulacan</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="services" className="section-anchor page-shell py-16 md:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">Online services</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">How can we help you today?</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">Start with a service below. You can securely follow your request whenever you need.</p>
            </div>
            <Link href="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              View all services <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Card key={service.title} className="border-slate-200 transition hover:-translate-y-1 hover:shadow-soft">
                  <CardContent className="p-6">
                    <span className={`grid size-12 place-items-center rounded-xl ${service.iconClass}`}><Icon size={22} /></span>
                    <h3 className="mt-5 text-lg font-bold text-slate-950">{service.title}</h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{service.description}</p>
                    <Link href={service.href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                      {service.action} <ArrowRight size={16} />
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
                <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">From the barangay</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Community updates</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">Important announcements and service notices from your local government.</p>
              </div>
              <Link href="/announcements" className="hidden items-center gap-2 text-sm font-semibold text-primary hover:underline sm:flex">
                All announcements <ArrowRight size={16} />
              </Link>
            </div>
            <Announcements />
          </div>
        </section>

        <section id="about" className="section-anchor page-shell py-16 md:py-20">
          <div className="grid items-center gap-8 rounded-3xl bg-emerald-50 p-7 md:grid-cols-[1fr_auto] md:p-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">Here for our community</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Public service that works for everyone.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">Our digital portal makes local services easier to access while keeping residents connected to the Barangay Office.</p>
            </div>
            <Button asChild variant="outline" className="w-fit border-emerald-800/20 bg-white text-emerald-900 hover:bg-emerald-100">
              <Link href="/register">Create a resident account <ArrowUpRight size={16} /></Link>
            </Button>
          </div>
        </section>
      </main>
      <footer id="contact" className="border-t bg-white">
        <div className="page-shell flex flex-col gap-3 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Barangay San Rafael I · San Jose del Monte, Bulacan</p>
          <a className="font-semibold text-slate-700 hover:text-primary" href="https://maps.google.com/?q=Barangay+San+Rafael+I+San+Jose+del+Monte+Bulacan">Find Barangay San Rafael I</a>
        </div>
      </footer>
    </>
  );
}
