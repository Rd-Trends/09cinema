"use client";

import Link from "next/link";
import { useState } from "react";
import { CINEMA, HALLS, PRICES } from "@/lib/data";
import { useMounted, useStore } from "@/lib/store";
import { dayLabel, isUpcoming, naira, nextDays, parseYmd, prettyDate, prettyTime, runtimeLabel, takenSeats, ymd } from "@/lib/utils";
import { Poster } from "@/components/Poster";

export default function FilmView({ id }: { id: string }) {
  const { films, bookings } = useStore();
  const mounted = useMounted();
  const film = films.find((f) => f.id === id);
  const today = mounted ? ymd(new Date()) : "2026-12-08";
  const days = nextDays(7, parseYmd(today));
  const firstBookable = film ? days.find((d) => d >= film.releaseDate) : undefined;
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? firstBookable;

  if (!film)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-white/60">We couldn&apos;t find that film.</p>
        <Link href="/" className="btn-primary mt-6">Back to movies</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm text-white/50 hover:text-white">← All movies</Link>
      <div className="mt-4 grid grid-cols-[96px_1fr] items-start gap-x-4 gap-y-6 sm:grid-cols-[150px_1fr] md:grid-cols-[260px_1fr] md:gap-x-8">
        <Poster film={film} className="shadow-2xl ring-1 ring-white/10 md:row-span-2" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">{film.genre}</p>
          <h1 className="font-display mt-1 text-3xl leading-none sm:text-5xl md:text-6xl">{film.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {[`Rated ${film.rating}`, runtimeLabel(film.runtime), film.language, `Released ${prettyDate(film.releaseDate)}`].map((t) => (
              <span key={t} className="rounded-full bg-white/5 px-3 py-1 text-white/70 ring-1 ring-white/10">{t}</span>
            ))}
          </div>
        </div>
        <div className="col-span-2 md:col-span-1 md:col-start-2">
          <p className="max-w-2xl text-white/80">{film.synopsis}</p>
          <p className="mt-2 text-sm text-white/50">Starring {film.cast}</p>

          {!firstBookable ? (
            <div className="card mt-8 p-5">
              <p className="font-semibold">Opens {prettyDate(film.releaseDate)}</p>
              <p className="mt-1 text-sm text-white/60">Tickets go on sale soon. Want a reminder when booking opens?</p>
              <a
                className="btn-primary mt-4"
                target="_blank"
                href={`https://wa.me/${CINEMA.whatsapp}?text=${encodeURIComponent(`Hi 09 Cinema, please notify me when tickets for ${film.title} are available.`)}`}
              >
                Notify me on WhatsApp
              </a>
            </div>
          ) : (
            <div className="mt-8">
              <h2 className="font-display text-3xl">Showtimes</h2>
              <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
                {days.map((d) => {
                  const disabled = d < film.releaseDate;
                  const active = d === date;
                  const dt = parseYmd(d);
                  return (
                    <button
                      key={d}
                      disabled={disabled}
                      onClick={() => setPicked(d)}
                      className={`flex min-w-16 flex-col items-center rounded-xl px-3 py-2 text-sm ring-1 transition ${
                        active ? "bg-red-600 ring-red-600" : "bg-white/5 ring-white/10 hover:bg-white/10"
                      } disabled:opacity-30`}
                    >
                      <span className="text-[11px] uppercase text-white/70">{dayLabel(d, today)}</span>
                      <span className="text-lg font-bold">{dt.getDate()}</span>
                      <span className="text-[11px] text-white/60">{dt.toLocaleDateString("en-GB", { month: "short" })}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-4">
                {HALLS.map((h) => {
                  const shows = film.screenings.filter((s) => s.hallId === h.id).sort((a, b) => a.time.localeCompare(b.time));
                  if (!shows.length || !date) return null;
                  return (
                    <div key={h.id} className="card p-4">
                      <p className="text-sm font-bold">{h.name}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {shows.map((s) => {
                          const past = mounted && !isUpcoming(date, s.time);
                          const left = 100 - takenSeats(film.id, date, s.time, bookings).size;
                          return past ? (
                            <span key={s.time} className="rounded-xl bg-white/5 px-4 py-2 text-sm text-white/25 line-through">
                              {prettyTime(s.time)}
                            </span>
                          ) : (
                            <Link
                              key={s.time}
                              href={`/book/${film.id}/${date}/${s.time.replace(":", "")}`}
                              className="group rounded-xl bg-white/5 px-4 py-2 text-center ring-1 ring-white/10 hover:bg-red-600 hover:ring-red-600"
                            >
                              <span className="block font-bold">{prettyTime(s.time)}</span>
                              <span className={`block text-[11px] ${left < 25 ? "text-amber-400" : "text-white/50"} group-hover:text-white`}>
                                {left < 25 ? `Only ${left} left` : `${left} seats left`}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-sm text-white/50">
                Regular {naira(PRICES.regular)} · VIP {naira(PRICES.vip)} · Popcorn &amp; drink included with every ticket
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
