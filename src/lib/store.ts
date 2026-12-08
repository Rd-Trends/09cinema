"use client";

import { useSyncExternalStore } from "react";
import { SEED_FILMS, type Film } from "./data";

export type Booking = {
  ref: string;
  kind: "movie" | "paintsip";
  filmId?: string;
  hallId?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  seats: string[];
  people?: number;
  extras: { id: string; qty: number }[];
  name: string;
  phone: string;
  email: string;
  total: number;
  payment: "paid" | "pay-at-counter";
  createdAt: string;
  checkedIn?: boolean;
};

export type Enquiry = {
  id: string;
  type: string;
  name: string;
  phone: string;
  date: string;
  guests: number;
  note: string;
  createdAt: string;
};

export type State = { films: Film[]; bookings: Booking[]; enquiries: Enquiry[] };

const KEY = "09cinema-demo-v1";
const seed = (): State => ({ films: structuredClone(SEED_FILMS), bookings: [], enquiries: [] });

let state: State | null = null;
const listeners = new Set<() => void>();
const SERVER_STATE = seed();

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...seed(), ...JSON.parse(raw) } : seed();
  } catch {
    state = seed();
  }
  return state!;
}

function save(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export function update(fn: (s: State) => State) {
  save(fn(load()));
}

export function resetDemo() {
  save(seed());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, load, () => SERVER_STATE);
}

const noop = () => () => {};
/** true only after hydration on the client — use to gate date-dependent UI. */
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** Ref of the booking just made in this tab, so the ticket page can celebrate. */
export let lastBookedRef: string | null = null;

export function addBooking(b: Booking) {
  lastBookedRef = b.ref;
  update((s) => ({ ...s, bookings: [b, ...s.bookings] }));
}

export function makeRef(prefix = "09C") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let r = "";
  for (let i = 0; i < 6; i++) r += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${r}`;
}
