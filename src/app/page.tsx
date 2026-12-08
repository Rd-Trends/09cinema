"use client";

import Link from "next/link";
import { CINEMA, EVENTS, HALLS, PAINT_SIP, PRICES } from "@/lib/data";
import { useMounted, useStore } from "@/lib/store";
import { dayLabel, isNowShowing, isUpcoming, naira, nextDays, parseYmd, prettyDate, prettyTime, runtimeLabel, ymd } from "@/lib/utils";
import { Poster } from "@/components/Poster";

export default function Home() {
  const { films } = useStore();
  const mounted = useMounted();
  const today = mounted ? ymd(new Date()) : "2026-12-08";
  const nowShowing = films.filter((f) => isNowShowing(f, today));
  const coming = films.filter((f) => !isNowShowing(f, today)).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
  const featured = nowShowing.find((f) => f.featured) ?? nowShowing[0];

  // today's remaining shows across both halls — or tomorrow's once today is over
  const showsOn = (d: string) =>
    films
      .filter((f) => isNowShowing(f, d))
      .flatMap((f) => f.screenings.map((s) => ({ film: f, ...s })))
      .filter((s) => !mounted || isUpcoming(d, s.time))
      .sort((a, b) => a.time.localeCompare(b.time));
  let schedDate = today;
  let todayShows = showsOn(today);
  if (mounted && todayShows.length === 0) {
    schedDate = nextDays(2, parseYmd(today))[1];
    todayShows = showsOn(schedDate);
  }

  return (
    <div>
      {/* HERO */}
      {featured && (
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background: `radial-gradient(80% 90% at 80% 0%, ${featured.palette[1]}55, transparent 60%), radial-gradient(60% 60% at 0% 100%, #e5091433, transparent 70%)`,
            }}
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-[1fr_280px] md:py-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-400">Now showing at 09 Cinema</p>
              <h1 className="font-display mt-3 text-5xl leading-[0.9] sm:text-7xl">{featured.title}</h1>
              <p className="mt-3 text-sm text-white/60">
                {featured.genre} · {runtimeLabel(featured.runtime)} · Rated {featured.rating}
              </p>
              <p className="mt-4 max-w-xl text-white/80">{featured.synopsis}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/films/${featured.id}`} className="btn-primary">
                  Get tickets — from {naira(PRICES.regular)}
                </Link>
                <a href="#today" className="btn-ghost">Today&apos;s schedule</a>
              </div>
              <p className="mt-3 text-xs text-white/50">🍿 Every ticket comes with popcorn and a drink.</p>
            </div>
            <Link href={`/films/${featured.id}`} className="mx-auto hidden w-full max-w-[280px] md:block">
              <Poster film={featured} className="shadow-2xl shadow-black ring-1 ring-white/10" />
            </Link>
          </div>
        </section>
      )}

      {/* NOW SHOWING */}
      <section id="now-showing" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-8">
        <SectionTitle kicker="Pick a film" title="Now showing" />
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {nowShowing.map((f) => (
            <Link key={f.id} href={`/films/${f.id}`} className="group">
              <Poster film={f} className="transition group-hover:-translate-y-1 group-hover:ring-2 group-hover:ring-red-600" />
              <p className="mt-2 line-clamp-1 font-semibold">{f.title}</p>
              <p className="text-xs text-white/50">
                {runtimeLabel(f.runtime)} · {f.screenings.length} shows daily
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* TODAY */}
      <section id="today" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-14">
        <SectionTitle kicker={mounted ? prettyDate(schedDate) : "Today"} title={`${dayLabel(schedDate, today)}'s schedule`} />
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {HALLS.map((h) => {
            const shows = todayShows.filter((s) => s.hallId === h.id);
            return (
              <div key={h.id} className="card p-4">
                <p className="text-sm font-bold text-red-400">{h.name}</p>
                {shows.length === 0 && <p className="mt-3 text-sm text-white/50">No more shows today — see tomorrow&apos;s times on each film.</p>}
                <ul className="mt-2 divide-y divide-white/5">
                  {shows.map((s) => (
                    <li key={s.film.id + s.time} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{s.film.title}</p>
                        <p className="text-xs text-white/50">{runtimeLabel(s.film.runtime)} · {s.film.rating}</p>
                      </div>
                      <Link
                        href={`/book/${s.film.id}/${schedDate}/${s.time.replace(":", "")}`}
                        className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-red-600"
                      >
                        {prettyTime(s.time)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* COMING SOON */}
      {coming.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14">
          <SectionTitle kicker="Mark your calendar" title="Coming soon" />
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {coming.map((f) => (
              <Link key={f.id} href={`/films/${f.id}`} className="group">
                <div className="relative">
                  <Poster film={f} className="opacity-80 transition group-hover:opacity-100" />
                  <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-black">
                    {prettyDate(f.releaseDate).slice(0, -5)}
                  </span>
                </div>
                <p className="mt-2 line-clamp-1 font-semibold">{f.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* EXPERIENCES */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="grid gap-4 md:grid-cols-2">
          <Link href="/experiences#paint-sip" className="card group relative overflow-hidden p-6">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-fuchsia-600/30 blur-3xl" />
            <p className="text-3xl">🎨🍷</p>
            <h3 className="font-display mt-3 text-4xl">Paint &amp; Sip</h3>
            <p className="mt-2 text-white/70">
              Guided painting, a drink in hand, your masterpiece to take home. {naira(PAINT_SIP.price)} per person.
            </p>
            <span className="mt-4 inline-block font-semibold text-red-400 group-hover:underline">Book a session →</span>
          </Link>
          <Link href="/experiences#private" className="card group relative overflow-hidden p-6">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-red-600/30 blur-3xl" />
            <p className="text-3xl">🎉🎬</p>
            <h3 className="font-display mt-3 text-4xl">Private screenings &amp; watch parties</h3>
            <p className="mt-2 text-white/70">Birthdays, church groups, company nights, film launches. Book a whole hall.</p>
            <span className="mt-4 inline-block font-semibold text-red-400 group-hover:underline">Make an enquiry →</span>
          </Link>
        </div>
        <p className="mt-4 text-sm text-white/50">
          Next event: <span className="text-white">{EVENTS[0].title}</span> · {prettyDate(EVENTS[0].date)}
        </p>
      </section>

      {/* VISIT */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="card grid gap-6 p-6 md:grid-cols-3">
          <Info icon="📍" title="Find us" body={CINEMA.address} link={{ href: CINEMA.mapsUrl, label: "Directions" }} />
          <Info icon="🕙" title="Opening hours" body={CINEMA.hours} />
          <Info icon="🎟️" title="Tickets" body={`Regular ${naira(PRICES.regular)} · VIP ${naira(PRICES.vip)} — popcorn & drink included`} />
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">{kicker}</p>
      <h2 className="font-display mt-1 text-4xl">{title}</h2>
    </div>
  );
}

function Info({ icon, title, body, link }: { icon: string; title: string; body: string; link?: { href: string; label: string } }) {
  return (
    <div>
      <p className="text-2xl">{icon}</p>
      <p className="mt-2 font-semibold">{title}</p>
      <p className="text-sm text-white/60">{body}</p>
      {link && (
        <a href={link.href} target="_blank" className="mt-1 inline-block text-sm text-red-400 hover:underline">
          {link.label} →
        </a>
      )}
    </div>
  );
}
