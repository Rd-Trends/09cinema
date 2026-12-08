import type { Film } from "./data";
import type { Booking } from "./store";

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

export const ymd = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const parseYmd = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function nextDays(n = 7, from = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    return ymd(d);
  });
}

export const dayLabel = (s: string, today = ymd(new Date())) => {
  const d = parseYmd(s);
  if (s === today) return "Today";
  const t = parseYmd(today);
  if (d.getTime() - t.getTime() === 86_400_000) return "Tomorrow";
  return d.toLocaleDateString("en-GB", { weekday: "short" });
};

export const prettyDate = (s: string) =>
  parseYmd(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const prettyTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "pm" : "am";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}${ampm}`;
};

export const runtimeLabel = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;

export const isNowShowing = (f: Film, today: string) => f.releaseDate <= today;

/** Showtime has not started yet (only matters for today). */
export const isUpcoming = (date: string, time: string, now = new Date()) => {
  const today = ymd(now);
  if (date > today) return true;
  if (date < today) return false;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m > now.getHours() * 60 + now.getMinutes();
};

// ---- seats ----
export const ROWS = "ABCDEFGHIJ".split("");
export const COLS = 10;
export const VIP_ROWS = ["I", "J"];
export const WHEELCHAIR = ["A1", "A10"];
export const ALL_SEATS = ROWS.flatMap((r) => Array.from({ length: COLS }, (_, i) => `${r}${i + 1}`));
export const isVip = (seat: string) => VIP_ROWS.includes(seat[0]);

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic "already sold" seats so the demo looks lived-in. */
export function seededTaken(showKey: string): Set<string> {
  let s = hash(showKey);
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
  const fill = 0.2 + rand() * 0.45;
  const taken = new Set<string>();
  for (const seat of ALL_SEATS) {
    // middle seats sell first
    const col = Number(seat.slice(1));
    const centre = 1 - Math.abs(col - 5.5) / 6;
    if (rand() < fill * (0.6 + centre * 0.7) && !WHEELCHAIR.includes(seat)) taken.add(seat);
  }
  return taken;
}

export const showKey = (filmId: string, date: string, time: string) => `${filmId}|${date}|${time}`;

export function takenSeats(filmId: string, date: string, time: string, bookings: Booking[]) {
  const t = seededTaken(showKey(filmId, date, time));
  for (const b of bookings)
    if (b.kind === "movie" && b.filmId === filmId && b.date === date && b.time === time) b.seats.forEach((x) => t.add(x));
  return t;
}

export const seatPrice = (seat: string, prices: { regular: number; vip: number }) =>
  isVip(seat) ? prices.vip : prices.regular;
