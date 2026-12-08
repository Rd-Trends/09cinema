"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { EXTRAS, HALLS, PRICES, type Film } from "@/lib/data";
import { resetDemo, update, useMounted, useStore, type State } from "@/lib/store";
import { isNowShowing, isVip, naira, prettyDate, prettyTime, runtimeLabel, seededTaken, showKey, takenSeats, ymd } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const PIN = "0909";
const AUTH_KEY = "09cinema-admin";

const authListeners = new Set<() => void>();
const authStore = {
  subscribe: (l: () => void) => (authListeners.add(l), () => authListeners.delete(l)),
  get: () => sessionStorage.getItem(AUTH_KEY) === "1",
  set: (v: boolean) => {
    if (v) sessionStorage.setItem(AUTH_KEY, "1");
    else sessionStorage.removeItem(AUTH_KEY);
    authListeners.forEach((l) => l());
  },
};

export default function AdminPage() {
  const authed = useSyncExternalStore(authStore.subscribe, authStore.get, () => false);
  const mounted = useMounted();
  if (!mounted) return <div className="py-32" />;
  return authed ? <Dashboard onLogout={() => authStore.set(false)} /> : <Login onOk={() => authStore.set(true)} />;
}

function Login({ onOk }: { onOk: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <form
        className="card w-full max-w-xs p-6 text-center"
        onSubmit={(e) => {
          e.preventDefault();
          if (pin === PIN) onOk();
          else setErr(true);
        }}
      >
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-5 font-semibold">Staff login</h1>
        <input
          autoFocus
          className="input mt-4 text-center text-2xl tracking-[0.6em]"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ""));
            setErr(false);
          }}
          placeholder="••••"
        />
        {err && <p className="mt-2 text-sm text-red-400">Wrong PIN</p>}
        <button className="btn-primary mt-4 w-full justify-center">Log in</button>
        <p className="mt-4 rounded-lg bg-amber-400/10 px-3 py-2 text-xs text-amber-300">Demo PIN: <b>{PIN}</b></p>
        <Link href="/" className="mt-4 block text-xs text-white/40 hover:text-white">← Back to website</Link>
      </form>
    </div>
  );
}

const TABS = ["Today", "Bookings", "Films & showtimes", "Enquiries"] as const;
type Tab = (typeof TABS)[number];

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("Today");
  const state = useStore();
  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-zinc-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Logo tagline={false} />
            <span className="hidden rounded bg-white/10 px-2 py-0.5 text-xs text-white/70 sm:inline">Staff</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="btn-ghost hidden px-3 py-1.5 text-xs sm:inline-flex">View site</Link>
            <button
              className="btn-ghost whitespace-nowrap px-3 py-1.5 text-xs"
              onClick={() => confirm("Reset all demo data (films, bookings, enquiries)?") && resetDemo()}
            >
              Reset demo
            </button>
            <button className="px-2 text-xs text-white/50 hover:text-white" onClick={onLogout}>Log out</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm ${tab === t ? "border-red-600 text-white" : "border-transparent text-white/50 hover:text-white"}`}
            >
              {t}
              {t === "Enquiries" && state.enquiries.length > 0 && (
                <span className="ml-1.5 rounded-full bg-red-600 px-1.5 text-[10px]">{state.enquiries.length}</span>
              )}
            </button>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6">
        {tab === "Today" && <Today state={state} />}
        {tab === "Bookings" && <Bookings state={state} />}
        {tab === "Films & showtimes" && <Films state={state} />}
        {tab === "Enquiries" && <Enquiries state={state} />}
      </div>
    </div>
  );
}

// ---------------- Today ----------------
function Today({ state }: { state: State }) {
  const today = ymd(new Date());
  const shows = state.films
    .filter((f) => isNowShowing(f, today))
    .flatMap((f) => f.screenings.map((s) => ({ film: f, ...s })))
    .sort((a, b) => a.time.localeCompare(b.time));

  const rows = shows.map((s) => {
    const taken = takenSeats(s.film.id, today, s.time, state.bookings);
    const online = state.bookings.filter((b) => b.kind === "movie" && b.filmId === s.film.id && b.date === today && b.time === s.time);
    const seeded = seededTaken(showKey(s.film.id, today, s.time));
    const seededRev = [...seeded].reduce((n, x) => n + (isVip(x) ? PRICES.vip : PRICES.regular), 0);
    const rev = seededRev + online.reduce((n, b) => n + b.total, 0);
    return { ...s, sold: taken.size, rev, online: online.reduce((n, b) => n + b.seats.length, 0) };
  });
  const tickets = rows.reduce((n, r) => n + r.sold, 0);
  const revenue = rows.reduce((n, r) => n + r.rev, 0);
  const onlineToday = state.bookings.filter((b) => b.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10));
  const snacks = onlineToday.flatMap((b) => b.extras).reduce((n, e) => n + e.qty * (EXTRAS.find((x) => x.id === e.id)?.price ?? 0), 0);

  return (
    <div>
      <p className="text-sm text-white/50">{prettyDate(today)}</p>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Tickets sold today" value={String(tickets)} />
        <Stat label="Ticket revenue today" value={naira(revenue)} />
        <Stat label="Online bookings today" value={String(onlineToday.length)} hint="made on this demo" />
        <Stat label="Snack add-ons (online)" value={naira(snacks)} />
      </div>

      <h2 className="mt-8 font-semibold">Shows today</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {HALLS.map((h) => (
          <div key={h.id} className="card p-4">
            <p className="text-sm font-bold text-red-400">{h.name}</p>
            <ul className="mt-2 space-y-3">
              {rows.filter((r) => r.hallId === h.id).map((r) => (
                <li key={r.film.id + r.time}>
                  <div className="flex justify-between text-sm">
                    <span>
                      <b>{prettyTime(r.time)}</b> · {r.film.title}
                    </span>
                    <span className="text-white/60">{r.sold}/100</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full ${r.sold > 80 ? "bg-amber-400" : "bg-red-600"}`} style={{ width: `${r.sold}%` }} />
                  </div>
                  {r.online > 0 && <p className="mt-1 text-[11px] text-emerald-400">{r.online} seat(s) booked online</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-white/40">
        Box-office numbers are simulated for the demo. Bookings you make on the public site show up here instantly.
      </p>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-white/50">{label}</p>
      <p className="mt-1 text-[clamp(1.15rem,6vw,1.5rem)] font-bold break-words">{value}</p>
      {hint && <p className="text-[11px] text-white/30">{hint}</p>}
    </div>
  );
}

// ---------------- Bookings ----------------
function Bookings({ state }: { state: State }) {
  const [q, setQ] = useState("");
  const list = state.bookings.filter((b) =>
    [b.ref, b.name, b.phone].some((x) => x.toLowerCase().includes(q.toLowerCase().trim())),
  );
  const setChecked = (ref: string, v: boolean) =>
    update((s) => ({ ...s, bookings: s.bookings.map((b) => (b.ref === ref ? { ...b, checkedIn: v } : b)) }));

  return (
    <div>
      <input className="input max-w-sm" placeholder="Search ref, name or phone (or scan QR)" value={q} onChange={(e) => setQ(e.target.value)} />
      {state.bookings.length === 0 ? (
        <div className="card mt-4 p-8 text-center text-white/60">
          No online bookings yet. <Link className="text-red-400 underline" href="/" target="_blank">Book a ticket on the site</Link> and it
          will appear here.
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase text-white/40">
              <tr>
                {["Ref", "Customer", "What", "When", "Total", "Payment", ""].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {list.map((b) => (
                <tr key={b.ref}>
                  <td className="px-4 py-3 font-mono text-xs">{b.ref}</td>
                  <td className="px-4 py-3">
                    {b.name}
                    <div className="text-xs text-white/40">{b.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    {b.kind === "paintsip" ? `Paint & Sip × ${b.people}` : state.films.find((f) => f.id === b.filmId)?.title}
                    {b.kind === "movie" && <div className="text-xs text-white/40">Seats {b.seats.join(", ")}</div>}
                  </td>
                  <td className="px-4 py-3">{prettyDate(b.date)}<div className="text-xs text-white/40">{prettyTime(b.time)}</div></td>
                  <td className="px-4 py-3 font-semibold">{naira(b.total)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${b.payment === "paid" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-400/15 text-amber-300"}`}>
                      {b.payment === "paid" ? "Paid online" : "Pay at counter"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setChecked(b.ref, !b.checkedIn)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${b.checkedIn ? "bg-emerald-600" : "bg-white/10 hover:bg-white/20"}`}
                    >
                      {b.checkedIn ? "✓ Checked in" : "Check in"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- Films ----------------
const blankFilm = (): Film => ({
  id: "",
  title: "",
  genre: "",
  rating: "15",
  runtime: 120,
  releaseDate: ymd(new Date()),
  synopsis: "",
  cast: "",
  language: "English",
  palette: ["#1f2937", "#e50914"],
  screenings: [{ hallId: "h1", time: "18:00" }],
});

function Films({ state }: { state: State }) {
  const [editing, setEditing] = useState<Film | null>(null);
  if (editing) return <FilmForm film={editing} onDone={() => setEditing(null)} />;
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">Changes appear on the public site immediately.</p>
        <button className="btn-primary px-4 py-2 text-sm" onClick={() => setEditing(blankFilm())}>+ Add film</button>
      </div>
      <div className="mt-4 grid gap-3">
        {state.films.map((f) => (
          <div key={f.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">
                {f.title} {f.featured && <span className="ml-1 rounded bg-red-600 px-1.5 text-[10px]">FEATURED</span>}
              </p>
              <p className="text-xs text-white/50">
                {f.genre} · {runtimeLabel(f.runtime)} · from {prettyDate(f.releaseDate)}
              </p>
              <p className="mt-1 text-xs text-white/70">
                {f.screenings
                  .map((s) => `${HALLS.find((h) => h.id === s.hallId)?.name} ${prettyTime(s.time)}`)
                  .join(" · ")}
              </p>
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setEditing(structuredClone(f))}>Edit</button>
              <button
                className="btn-ghost px-3 py-1.5 text-xs text-red-300"
                onClick={() => confirm(`Remove ${f.title}?`) && update((s) => ({ ...s, films: s.films.filter((x) => x.id !== f.id) }))}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FilmForm({ film, onDone }: { film: Film; onDone: () => void }) {
  const [f, setF] = useState<Film>(film);
  const isNew = !film.id;
  const set = <K extends keyof Film>(k: K, v: Film[K]) => setF({ ...f, [k]: v });

  function save(e: React.FormEvent) {
    e.preventDefault();
    const id = f.id || f.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36);
    const next = { ...f, id, screenings: [...f.screenings].sort((a, b) => a.time.localeCompare(b.time)) };
    update((s) => ({
      ...s,
      films: (isNew ? [...s.films, next] : s.films.map((x) => (x.id === id ? next : x))).map((x) =>
        next.featured && x.id !== id ? { ...x, featured: false } : x,
      ),
    }));
    onDone();
  }

  return (
    <form onSubmit={save} className="card max-w-3xl p-5">
      <h2 className="text-lg font-bold">{isNew ? "Add film" : `Edit ${film.title}`}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <L label="Title" full><input required className="input" value={f.title} onChange={(e) => set("title", e.target.value)} /></L>
        <L label="Genre"><input className="input" value={f.genre} onChange={(e) => set("genre", e.target.value)} placeholder="Drama · Comedy" /></L>
        <L label="Rating">
          <select className="input" value={f.rating} onChange={(e) => set("rating", e.target.value)}>
            {["G", "PG", "12", "12A", "15", "18"].map((r) => <option key={r} className="bg-zinc-900">{r}</option>)}
          </select>
        </L>
        <L label="Runtime (minutes)"><input type="number" className="input" value={f.runtime} onChange={(e) => set("runtime", Number(e.target.value))} /></L>
        <L label="Showing from"><input type="date" className="input" value={f.releaseDate} onChange={(e) => set("releaseDate", e.target.value)} /></L>
        <L label="Cast" full><input className="input" value={f.cast} onChange={(e) => set("cast", e.target.value)} /></L>
        <L label="Synopsis" full><textarea className="input min-h-24" value={f.synopsis} onChange={(e) => set("synopsis", e.target.value)} /></L>
        <L label="Poster image URL (optional)" full>
          <input className="input" value={f.posterUrl ?? ""} onChange={(e) => set("posterUrl", e.target.value || undefined)} placeholder="https://…" />
        </L>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" className="accent-red-600" checked={!!f.featured} onChange={(e) => set("featured", e.target.checked)} />
          Feature on the homepage banner
        </label>
      </div>

      <h3 className="mt-6 font-semibold">Daily showtimes</h3>
      <div className="mt-2 space-y-2">
        {f.screenings.map((s, i) => (
          <div key={i} className="flex gap-2">
            <select
              className="input max-w-36"
              value={s.hallId}
              onChange={(e) => set("screenings", f.screenings.map((x, j) => (j === i ? { ...x, hallId: e.target.value } : x)))}
            >
              {HALLS.map((h) => <option key={h.id} value={h.id} className="bg-zinc-900">{h.name}</option>)}
            </select>
            <input
              type="time"
              min="10:00"
              max="22:00"
              className="input max-w-36"
              value={s.time}
              onChange={(e) => set("screenings", f.screenings.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))}
            />
            <button type="button" className="px-3 text-white/50 hover:text-red-400" onClick={() => set("screenings", f.screenings.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        ))}
        <button type="button" className="text-sm text-red-400 hover:underline" onClick={() => set("screenings", [...f.screenings, { hallId: "h1", time: "20:00" }])}>
          + Add showtime
        </button>
      </div>

      <div className="mt-6 flex gap-2">
        <button className="btn-primary">Save</button>
        <button type="button" className="btn-ghost" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

function L({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <label className={`grid gap-1 text-sm ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-white/60">{label}</span>
      {children}
    </label>
  );
}

// ---------------- Enquiries ----------------
function Enquiries({ state }: { state: State }) {
  if (!state.enquiries.length)
    return (
      <div className="card p-8 text-center text-white/60">
        No enquiries yet. Private screening requests from the <Link className="text-red-400 underline" href="/experiences#private" target="_blank">Events page</Link> land here.
      </div>
    );
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {state.enquiries.map((e) => (
        <div key={e.id} className="card p-4">
          <div className="flex justify-between">
            <p className="font-semibold">{e.type} · {e.guests} guests</p>
            <span className="text-xs text-white/40">{new Date(e.createdAt).toLocaleString("en-GB")}</span>
          </div>
          <p className="mt-1 text-sm">{e.name} · <a className="text-red-400" href={`tel:${e.phone}`}>{e.phone}</a></p>
          <p className="text-sm text-white/60">Wants: {e.date ? prettyDate(e.date) : "flexible"}</p>
          {e.note && <p className="mt-2 rounded-lg bg-white/5 p-2 text-sm text-white/70">{e.note}</p>}
          <a className="btn-ghost mt-3 px-3 py-1.5 text-xs" target="_blank" href={`https://wa.me/${e.phone.replace(/\D/g, "").replace(/^0/, "234")}`}>
            Reply on WhatsApp
          </a>
        </div>
      ))}
    </div>
  );
}
