"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CINEMA, DEVELOPER } from "@/lib/data";
import { Logo } from "./Logo";

export function DemoBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="bg-amber-400 px-4 py-1.5 text-center text-xs font-medium text-black">
        Concept demo for 09 Cinema, by {DEVELOPER.name} ·{" "}
        <button onClick={() => setOpen(true)} className="font-bold underline underline-offset-2">
          Get in touch
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-zinc-900 p-6 ring-1 ring-white/10" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs uppercase tracking-widest text-amber-400">About this demo</p>
            <h2 className="mt-1 text-xl font-bold">Hi 09 Cinema 👋</h2>
            <p className="mt-2 text-sm text-white/70">
              I built this sample to show what online tickets, showtimes and bookings could look like for you. The films,
              prices and seat sales are sample data. Let&apos;s make the real one.
            </p>
            <div className="mt-5 grid gap-2 text-sm">
              <a className="btn-primary justify-center" href={`https://wa.me/${DEVELOPER.whatsapp}?text=${encodeURIComponent("Hi Daniel, I saw the 09 Cinema demo.")}`} target="_blank">
                WhatsApp {DEVELOPER.phone}
              </a>
              <a className="btn-ghost justify-center" href={`mailto:${DEVELOPER.email}`}>{DEVELOPER.email}</a>
              <a className="btn-ghost justify-center" href={DEVELOPER.site} target="_blank">Portfolio · dev-rd.vercel.app</a>
            </div>
            <p className="mt-4 text-center text-xs text-white/40">— {DEVELOPER.name}</p>
          </div>
        </div>
      )}
    </>
  );
}

const NAV = [
  { href: "/", label: "Movies" },
  { href: "/experiences", label: "Paint & Sip · Events" },
  { href: "/my-tickets", label: "My tickets" },
];

export function Header() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#07070a]/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="09 Cinema home">
          <Logo />
        </Link>
        <nav className="hidden gap-6 text-sm text-white/70 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={path === n.href ? "text-white" : "hover:text-white"}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/#now-showing" className="btn-primary shrink-0 px-3.5 py-2 text-xs sm:px-4 sm:text-sm">
          Buy tickets
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 text-xs md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 ${path === n.href ? "bg-white text-black" : "bg-white/5 text-white/70"}`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="mt-20 border-t border-white/5 bg-black/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-white/60 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3">{CINEMA.claim}. Two halls, paint &amp; sip, popcorn, coffee and good company.</p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-white">Visit</p>
          <p>{CINEMA.address}</p>
          <p>{CINEMA.hours}</p>
          <a className="text-red-400 hover:underline" href={CINEMA.mapsUrl} target="_blank">Get directions →</a>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-white">Contact</p>
          <a className="block hover:text-white" href={`tel:${CINEMA.phone.replace(/\s/g, "")}`}>{CINEMA.phone}</a>
          <a className="block hover:text-white" href={`https://wa.me/${CINEMA.whatsapp}`} target="_blank">WhatsApp us</a>
          <a className="block hover:text-white" href={CINEMA.instagram} target="_blank">Instagram @09cinemang</a>
          <Link className="block pt-2 text-white/30 hover:text-white/60" href="/admin">Staff login</Link>
        </div>
      </div>
    </footer>
  );
}
