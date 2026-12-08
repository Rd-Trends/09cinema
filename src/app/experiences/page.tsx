"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EVENTS, PAINT_SIP } from "@/lib/data";
import { addBooking, makeRef, update, useMounted, useStore } from "@/lib/store";
import { dayLabel, isUpcoming, naira, nextDays, parseYmd, prettyDate, prettyTime, ymd } from "@/lib/utils";
import { PayButton } from "@/components/Checkout";

export default function Experiences() {
  const mounted = useMounted();
  const today = mounted ? ymd(new Date()) : "2026-12-08";
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">More than movies</p>
      <h1 className="font-display text-5xl sm:text-6xl">Paint &amp; Sip · Events</h1>

      <PaintSip today={today} mounted={mounted} />
      <PrivateEnquiry />

      <section className="mt-14">
        <h2 className="font-display text-4xl">Events</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {EVENTS.map((e) => {
            const past = e.date < today;
            return (
              <article key={e.id} className={`card p-5 ${past ? "opacity-70" : ""}`}>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase">
                  <span className={`rounded-full px-2 py-0.5 ${past ? "bg-white/10 text-white/60" : "bg-red-600"}`}>
                    {past ? "Past event" : "Upcoming"}
                  </span>
                  {e.example && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-black">Example</span>}
                </div>
                <h3 className="mt-3 text-lg font-bold leading-snug">{e.title}</h3>
                <p className="mt-1 text-sm text-red-300">{prettyDate(e.date)} · {prettyTime(e.time)}</p>
                <p className="mt-2 text-sm text-white/60">{e.blurb}</p>
                {e.price && <p className="mt-3 font-semibold">{naira(e.price)}</p>}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function PaintSip({ today, mounted }: { today: string; mounted: boolean }) {
  const router = useRouter();
  const { bookings } = useStore();
  const days = nextDays(7, parseYmd(today));
  const [date, setDate] = useState(days[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const [people, setPeople] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const activeDate = days.includes(date) ? date : days[0];

  const booked = (s: string) =>
    bookings.filter((b) => b.kind === "paintsip" && b.date === activeDate && b.time === s).reduce((n, b) => n + (b.people ?? 0), 0) +
    // a few seeded bookings so it looks busy
    ((activeDate.charCodeAt(9) + s.charCodeAt(1)) % 9);
  const total = people * PAINT_SIP.price;
  const ok = slot && name.trim().length > 1 && phone.trim().length >= 10 && /\S+@\S+\.\S+/.test(email);

  function finish(reference: string) {
    addBooking({
      ref: reference,
      kind: "paintsip",
      date: activeDate,
      time: slot!,
      seats: [],
      people,
      extras: [],
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      total,
      payment: "paid",
      createdAt: new Date().toISOString(),
    });
    router.push(`/ticket/${reference}`);
  }

  return (
    <section id="paint-sip" className="mt-8 scroll-mt-28">
      <div className="card grid gap-6 overflow-hidden p-5 md:grid-cols-[1fr_1.2fr] md:p-7">
        <div className="relative">
          <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-fuchsia-600/25 blur-3xl" />
          <p className="relative text-4xl">🎨🍷</p>
          <h2 className="font-display relative mt-2 text-4xl">Paint &amp; Sip</h2>
          <p className="relative mt-2 text-white/70">
            No experience needed. Our host guides you step by step while you sip and unwind. Perfect for dates, friends
            and birthdays.
          </p>
          <ul className="relative mt-4 space-y-1.5 text-sm">
            {PAINT_SIP.includes.map((i) => (
              <li key={i}>✓ {i}</li>
            ))}
          </ul>
          <p className="relative mt-4 text-2xl font-bold">
            {naira(PAINT_SIP.price)} <span className="text-sm font-normal text-white/50">per person</span>
          </p>
        </div>

        <div className="space-y-4">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {days.map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDate(d);
                  setSlot(null);
                }}
                className={`min-w-16 rounded-xl px-3 py-2 text-sm ring-1 ${d === activeDate ? "bg-red-600 ring-red-600" : "bg-white/5 ring-white/10"}`}
              >
                <span className="block text-[11px] uppercase text-white/70">{dayLabel(d, today)}</span>
                <span className="block font-bold">{parseYmd(d).getDate()}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {PAINT_SIP.slots.map((s) => {
              const left = PAINT_SIP.capacityPerSlot - booked(s);
              const disabled = (mounted && !isUpcoming(activeDate, s)) || left < people;
              return (
                <button
                  key={s}
                  disabled={disabled}
                  onClick={() => setSlot(s)}
                  className={`rounded-xl px-2 py-2.5 text-center ring-1 disabled:opacity-30 ${slot === s ? "bg-red-600 ring-red-600" : "bg-white/5 ring-white/10"}`}
                >
                  <span className="block font-bold">{prettyTime(s)}</span>
                  <span className="block text-[11px] text-white/60">{Math.max(left, 0)} spots left</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Guests</span>
            <div className="flex items-center gap-3">
              <button className="h-8 w-8 rounded-full bg-white/10" onClick={() => setPeople(Math.max(1, people - 1))}>−</button>
              <span className="w-4 text-center font-bold">{people}</span>
              <button className="h-8 w-8 rounded-full bg-red-600" onClick={() => setPeople(Math.min(8, people + 1))}>+</button>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <input className="input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" placeholder="Phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className="input" placeholder="Email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <PayButton amount={total} email={email} refPrefix="PNS" onPaid={finish} disabled={!ok} />
        </div>
      </div>
    </section>
  );
}

function PrivateEnquiry() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ type: "Birthday", name: "", phone: "", date: "", guests: 30, note: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: k === "guests" ? Number(e.target.value) : e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    update((s) => ({
      ...s,
      enquiries: [{ id: makeRef("ENQ"), ...form, createdAt: new Date().toISOString() }, ...s.enquiries],
    }));
    setSent(true);
  }

  return (
    <section id="private" className="mt-14 scroll-mt-28">
      <div className="card grid gap-6 p-5 md:grid-cols-[1fr_1.2fr] md:p-7">
        <div>
          <p className="text-4xl">🎉🎬</p>
          <h2 className="font-display mt-2 text-4xl">Private screenings &amp; watch parties</h2>
          <p className="mt-2 text-white/70">
            Hire a whole 100-seat hall for a birthday, church or school group, company night, product launch or film
            premiere. Bring your own film or pick from our lineup. We&apos;ll handle popcorn, drinks and pastries.
          </p>
          <p className="mt-3 text-sm text-white/50">Send an enquiry and our team will call you back with a quote.</p>
        </div>
        {sent ? (
          <div className="flex flex-col items-center justify-center rounded-xl bg-emerald-500/10 p-6 text-center ring-1 ring-emerald-500/30">
            <p className="text-4xl">✅</p>
            <p className="mt-2 font-bold">Enquiry received</p>
            <p className="mt-1 text-sm text-white/60">We&apos;ll call {form.name.split(" ")[0] || "you"} on {form.phone} within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Occasion
              <select className="input mt-1" value={form.type} onChange={set("type")}>
                {["Birthday", "Watch party", "Church / school group", "Company event", "Film premiere / launch", "Other"].map((o) => (
                  <option key={o} className="bg-zinc-900">{o}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Preferred date
              <input required type="date" className="input mt-1" value={form.date} onChange={set("date")} />
            </label>
            <label className="text-sm">
              Your name
              <input required className="input mt-1" value={form.name} onChange={set("name")} />
            </label>
            <label className="text-sm">
              Phone
              <input required className="input mt-1" inputMode="tel" value={form.phone} onChange={set("phone")} />
            </label>
            <label className="text-sm sm:col-span-2">
              Number of guests: <b>{form.guests}</b>
              <input type="range" min={10} max={100} step={5} className="mt-2 w-full accent-red-600" value={form.guests} onChange={set("guests")} />
            </label>
            <label className="text-sm sm:col-span-2">
              Anything else?
              <textarea className="input mt-1 min-h-20" value={form.note} onChange={set("note")} placeholder="Film you'd like, decorations, cake…" />
            </label>
            <button className="btn-primary justify-center sm:col-span-2">Send enquiry</button>
          </form>
        )}
      </div>
    </section>
  );
}
