"use client";

import Link from "next/link";
import { useMounted, useStore } from "@/lib/store";
import { naira, prettyDate, prettyTime } from "@/lib/utils";

export default function MyTickets() {
  const { bookings, films } = useStore();
  const mounted = useMounted();
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-5xl">My tickets</h1>
      <p className="text-sm text-white/50">Tickets booked on this phone.</p>
      {mounted && bookings.length === 0 && (
        <div className="card mt-6 p-6 text-center">
          <p className="text-white/60">No tickets yet.</p>
          <Link href="/#now-showing" className="btn-primary mt-4">Find a movie</Link>
        </div>
      )}
      <ul className="mt-6 space-y-3">
        {mounted &&
          bookings.map((b) => (
            <li key={b.ref}>
              <Link href={`/ticket/${b.ref}`} className="card flex items-center justify-between gap-3 p-4 hover:bg-white/5">
                <div>
                  <p className="font-semibold">{b.kind === "paintsip" ? "Paint & Sip" : films.find((f) => f.id === b.filmId)?.title}</p>
                  <p className="text-sm text-white/50">
                    {prettyDate(b.date)} · {prettyTime(b.time)} · {b.kind === "movie" ? `Seats ${b.seats.join(", ")}` : `${b.people} guests`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{naira(b.total)}</p>
                  <p className={`text-xs ${b.payment === "paid" ? "text-emerald-400" : "text-amber-400"}`}>
                    {b.payment === "paid" ? "Paid" : "Pay at counter"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}
