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

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative isolate flex min-h-[490px] items-center overflow-hidden bg-neutral-950 text-white md:min-h-[550px]">
          <Image src={hallPhoto} alt="Barangay San Rafael I hall" fill priority sizes="100vw" className="-z-20 object-cover grayscale" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
          <div className="page-shell w-full py-16 md:py-20">
            <div className="max-w-3xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[.16em] text-white/75">Resident services portal | San Jose del Monte, Bulacan</p>
              <h1 className="max-w-2xl text-3xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">Barangay San Rafael I</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/80 sm:text-lg">Local services, made simpler. Request documents, follow community updates, and keep track of applications online.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-white text-neutral-950 hover:bg-neutral-200">
                  <Link href="/services">Explore services <ArrowRight size={18} /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/40 bg-black/20 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/track">Track a request</Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-white/80">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={16} /> Secure resident accounts</span>
                <span className="inline-flex items-center gap-2"><Clock3 size={16} /> Track requests anytime</span>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="section-anchor page-shell py-16 md:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">Online services</p>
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
                <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">From the barangay</p>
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
          <div className="grid items-center gap-8 rounded-lg border bg-neutral-100 p-7 md:grid-cols-[1fr_auto] md:p-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">Here for our community</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Public service that works for everyone.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">Our digital portal makes local services easier to access while keeping residents connected to the Barangay Office.</p>
            </div>
            <Button asChild variant="outline" className="w-fit border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-200">
              <Link href="/register">Create a resident account <ArrowUpRight size={16} /></Link>
            </Button>
          </div>
        </section>
      </main>
      <footer id="contact" className="border-t bg-white">
        <div className="page-shell flex flex-col gap-3 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Barangay San Rafael I · San Jose del Monte, Bulacan</p>
          <div className="flex gap-5">
            <Link className="font-semibold text-slate-700 hover:text-primary" href="/contact">Contact</Link>
            <a className="font-semibold text-slate-700 hover:text-primary" href="https://maps.google.com/?q=Barangay+San+Rafael+I+San+Jose+del+Monte+Bulacan">Find Barangay San Rafael I</a>
          </div>
        </div>
      </footer>
    </>
  );
}
