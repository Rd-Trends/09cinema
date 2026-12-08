"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EXTRAS, HALLS, PRICES } from "@/lib/data";
import { addBooking, makeRef, useMounted, useStore } from "@/lib/store";
import { isUpcoming, isVip, naira, prettyDate, prettyTime, seatPrice, takenSeats } from "@/lib/utils";
import { SeatMap } from "@/components/SeatMap";
import { PayButton } from "@/components/Checkout";

const STEPS = ["Seats", "Snacks", "Details", "Pay"] as const;
const MAX_SEATS = 10;

export default function BookingFlow({ filmId, date, time }: { filmId: string; date: string; time: string }) {
  const router = useRouter();
  const { films, bookings } = useStore();
  const mounted = useMounted();
  const film = films.find((f) => f.id === filmId);
  const screening = film?.screenings.find((s) => s.time === time);
  const hall = HALLS.find((h) => h.id === screening?.hallId);

  const [step, setStep] = useState(0);
  const [seats, setSeats] = useState<string[]>([]);
  const [extras, setExtras] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const taken = useMemo(() => takenSeats(filmId, date, time, bookings), [filmId, date, time, bookings]);

  if (!mounted) return <div className="py-32" />;
  if (!film || !screening || !hall)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-white/60">This showtime isn&apos;t available.</p>
        <Link href="/" className="btn-primary mt-6">Back to movies</Link>
      </div>
    );
  if (!isUpcoming(date, time) || date < film.releaseDate)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-white/60">This show has already started or isn&apos;t on sale yet.</p>
        <Link href={`/films/${film.id}`} className="btn-primary mt-6">Pick another time</Link>
      </div>
    );

  const ticketTotal = seats.reduce((s, x) => s + seatPrice(x, PRICES), 0);
  const extrasTotal = EXTRAS.reduce((s, e) => s + (extras[e.id] ?? 0) * e.price, 0);
  const total = ticketTotal + extrasTotal;
  const vipCount = seats.filter(isVip).length;
  const detailsOk = name.trim().length > 1 && /^\+?[\d\s]{10,15}$/.test(phone.trim()) && /\S+@\S+\.\S+/.test(email);

  function toggle(seat: string) {
    setSeats((s) => (s.includes(seat) ? s.filter((x) => x !== seat) : s.length >= MAX_SEATS ? s : [...s, seat]));
  }

  function finish(payment: "paid" | "pay-at-counter", reference = makeRef()) {
    addBooking({
      ref: reference,
      kind: "movie",
      filmId,
      hallId: hall!.id,
      date,
      time,
      seats: [...seats].sort(),
      extras: Object.entries(extras).filter(([, q]) => q > 0).map(([id, qty]) => ({ id, qty })),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      total,
      payment,
      createdAt: new Date().toISOString(),
    });
    router.push(`/ticket/${reference}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-40 md:pb-10">
      {/* header */}
      <Link href={`/films/${film.id}`} className="text-sm text-white/50 hover:text-white">← {film.title}</Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-4xl leading-none">{film.title}</h1>
        <p className="text-sm text-white/60">
          {prettyDate(date)} · {prettyTime(time)} · {hall.name}
        </p>
      </div>

      {/* stepper */}
      <ol className="mt-5 grid grid-cols-4 gap-1 text-[11px] font-semibold uppercase tracking-wide">
        {STEPS.map((s, i) => (
          <li key={s} className={i <= step ? "text-white" : "text-white/30"}>
            <div className={`mb-1.5 h-1 rounded-full ${i <= step ? "bg-red-600" : "bg-white/10"}`} />
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px] [&>*]:min-w-0">
        <div className="card overflow-x-auto p-5">
          {step === 0 && (
            <>
              <h2 className="mb-5 font-semibold">Choose your seats <span className="text-white/40">(up to {MAX_SEATS})</span></h2>
              <SeatMap taken={taken} selected={seats} onToggle={toggle} />
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="font-semibold">Add snacks</h2>
              <p className="mt-1 text-sm text-white/60">
                🍿 Popcorn and a drink are already included with each ticket ({seats.length}×). Want anything extra?
              </p>
              <ul className="mt-4 divide-y divide-white/5">
                {EXTRAS.map((e) => {
                  const q = extras[e.id] ?? 0;
                  return (
                    <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-medium">{e.name}</p>
                        <p className="text-xs text-white/50">{e.desc} · {naira(e.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          aria-label={`Remove ${e.name}`}
                          className="h-8 w-8 rounded-full bg-white/10 text-lg disabled:opacity-30"
                          disabled={q === 0}
                          onClick={() => setExtras({ ...extras, [e.id]: q - 1 })}
                        >
                          −
                        </button>
                        <span className="w-5 text-center font-bold">{q}</span>
                        <button
                          aria-label={`Add ${e.name}`}
                          className="h-8 w-8 rounded-full bg-red-600 text-lg"
                          onClick={() => setExtras({ ...extras, [e.id]: q + 1 })}
                        >
                          +
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-semibold">Where should we send your ticket?</h2>
              <div className="mt-4 grid gap-3">
                <label className="text-sm">
                  Full name
                  <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Adaeze Okon" autoComplete="name" />
                </label>
                <label className="text-sm">
                  Phone (WhatsApp)
                  <input className="input mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0803 000 0000" inputMode="tel" autoComplete="tel" />
                </label>
                <label className="text-sm">
                  Email
                  <input className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" inputMode="email" autoComplete="email" />
                </label>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-semibold">How would you like to pay?</h2>
              <div className="mt-4 space-y-4">
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-red-600/60">
                  <p className="font-semibold">Pay now <span className="ml-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px]">Recommended</span></p>
                  <p className="mb-4 mt-1 text-sm text-white/60">Card, bank transfer or USSD. Skip the queue, walk straight in.</p>
                  <PayButton amount={total} email={email} onPaid={(ref) => finish("paid", ref)} />
                </div>
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <p className="font-semibold">Reserve, pay at the counter</p>
                  <p className="mb-4 mt-1 text-sm text-white/60">Seats are held until 30 minutes before the show.</p>
                  <button className="btn-ghost w-full justify-center" onClick={() => finish("pay-at-counter")}>
                    Reserve seats
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* summary */}
        <aside className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-zinc-950/95 p-4 backdrop-blur md:static md:h-fit md:rounded-2xl md:border md:bg-white/[0.03]">
          <div className="hidden md:block">
            <p className="text-xs uppercase tracking-widest text-white/40">Your order</p>
            <p className="mt-2 font-semibold">{film.title}</p>
            <p className="text-sm text-white/60">{prettyDate(date)} · {prettyTime(time)} · {hall.name}</p>
            <div className="my-4 space-y-1 border-y border-white/10 py-3 text-sm">
              {seats.length === 0 && <p className="text-white/40">No seats selected</p>}
              {seats.length - vipCount > 0 && (
                <Row l={`${seats.length - vipCount} × Regular`} r={naira((seats.length - vipCount) * PRICES.regular)} />
              )}
              {vipCount > 0 && <Row l={`${vipCount} × VIP`} r={naira(vipCount * PRICES.vip)} />}
              {EXTRAS.filter((e) => extras[e.id]).map((e) => (
                <Row key={e.id} l={`${extras[e.id]} × ${e.name}`} r={naira(extras[e.id] * e.price)} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-white/50">{seats.length ? `Seats ${[...seats].sort().join(", ")}` : "Total"}</p>
              <p className="text-2xl font-bold">{naira(total)}</p>
            </div>
            <div className="flex gap-2">
              {step > 0 && (
                <button className="btn-ghost px-4" onClick={() => setStep(step - 1)}>Back</button>
              )}
              {step < 3 && (
                <button
                  className="btn-primary"
                  disabled={(step === 0 && seats.length === 0) || (step === 2 && !detailsOk)}
                  onClick={() => setStep(step + 1)}
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ l, r }: { l: string; r: string }) {
  return (
    <p className="flex justify-between gap-3">
      <span className="text-white/70">{l}</span>
      <span>{r}</span>
    </p>
  );
}
