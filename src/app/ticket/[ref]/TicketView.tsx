"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { QRCodeSVG } from "qrcode.react";
import { CINEMA, EXTRAS, HALLS } from "@/lib/data";
import { lastBookedRef, useMounted, useStore } from "@/lib/store";
import { naira, prettyDate, prettyTime } from "@/lib/utils";
import { LogoMark } from "@/components/Logo";

export default function TicketView({ ticketRef }: { ticketRef: string }) {
  const { bookings, films } = useStore();
  const mounted = useMounted();
  const b = bookings.find((x) => x.ref === ticketRef);
  const ticketEl = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  if (!mounted) return <div className="py-32" />;
  if (!b)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-white/60">
          Ticket {ticketRef} wasn&apos;t found on this device.
        </p>
        <Link href="/my-tickets" className="btn-primary mt-6">
          My tickets
        </Link>
      </div>
    );

  const film = films.find((f) => f.id === b.filmId);
  const hall = HALLS.find((h) => h.id === b.hallId);
  const isNew = lastBookedRef === b.ref;
  const title =
    b.kind === "paintsip" ? "Paint & Sip Session" : (film?.title ?? "Movie");
  async function saveImage() {
    if (!ticketEl.current || !b) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(ticketEl.current, { pixelRatio: 3, style: { margin: "0" } });
      const fileName = `09cinema-ticket-${b.ref}.png`;
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], fileName, { type: "image/png" });
      // Phones: open the share sheet (Save Image, WhatsApp…). Desktop: download the PNG.
      const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
      if (mobile && navigator.canShare?.({ files: [file] })) {
        await navigator
          .share({ files: [file], title: "09 Cinema ticket" })
          .catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = fileName;
        a.click();
      }
    } finally {
      setSaving(false);
    }
  }

  const shareText = `My 09 Cinema ticket 🎬 ${title} — ${prettyDate(b.date)}, ${prettyTime(b.time)}. Ref ${b.ref}`;

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      {isNew && (
        <div className="mb-6 text-center">
          <p className="text-4xl">🎉</p>
          <h1 className="font-display mt-2 text-4xl">
            {b.payment === "paid" ? "You're booked!" : "Seats reserved!"}
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {b.payment === "paid"
              ? "Show this QR code at the door. Screenshot it or save it to your phone."
              : "Pay at the counter at least 30 minutes before the show, then show this QR code at the door."}
          </p>
        </div>
      )}

      {/* dark frame = the saved image's border; negative margin keeps on-screen layout unchanged */}
      <div ref={ticketEl} className="-m-4 bg-[#07070a] p-4">
        <div className="overflow-hidden rounded-3xl bg-white text-zinc-900 shadow-2xl shadow-red-900/30">
          <div className="flex items-center justify-between bg-[#07070a] px-5 py-4 text-white">
            <span className="flex items-center gap-2">
              <LogoMark className="h-6 w-auto" />
              <span className="font-display text-xl tracking-[0.12em]">
                CINEMA
              </span>
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${b.payment === "paid" ? "bg-emerald-500" : "bg-amber-400 text-black"}`}
            >
              {b.payment === "paid" ? "Paid" : "Pay at counter"}
            </span>
          </div>
          <div className="px-5 pt-5">
            <p className="text-xs uppercase tracking-widest text-zinc-400">
              {b.kind === "paintsip" ? "Experience" : "Admit " + b.seats.length}
            </p>
            <h2 className="font-display text-3xl leading-none">{title}</h2>
            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <Field k="Date" v={prettyDate(b.date).replace(/ \d{4}$/, "")} />
              <Field k="Time" v={prettyTime(b.time)} />
              <Field
                k={b.kind === "paintsip" ? "Guests" : "Hall"}
                v={
                  b.kind === "paintsip" ? String(b.people) : (hall?.name ?? "-")
                }
              />
            </div>
            {b.kind === "movie" && (
              <div className="mt-3 text-sm">
                <p className="text-[11px] uppercase tracking-wide text-zinc-400">
                  Seats
                </p>
                <p className="font-bold">{b.seats.join(", ")}</p>
              </div>
            )}
            {b.kind === "movie" && (
              <p className="mt-3 text-sm">
                🍿 {b.seats.length} × popcorn &amp; drink included
              </p>
            )}
            {b.extras.length > 0 && (
              <p className="mt-1 text-sm text-zinc-600">
                +{" "}
                {b.extras
                  .map(
                    (e) =>
                      `${e.qty}× ${EXTRAS.find((x) => x.id === e.id)?.name}`,
                  )
                  .join(", ")}
              </p>
            )}
          </div>
          <div className="relative my-5 border-t-2 border-dashed border-zinc-200">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#07070a]" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#07070a]" />
          </div>
          <div className="flex items-center gap-5 px-5 pb-6">
            <QRCodeSVG value={`09CINEMA:${b.ref}`} size={116} />
            <div className="text-sm">
              <p className="text-[11px] uppercase tracking-wide text-zinc-400">
                Booking ref
              </p>
              <p className="font-mono text-lg font-bold">{b.ref}</p>
              <p className="mt-2 text-[11px] uppercase tracking-wide text-zinc-400">
                Name
              </p>
              <p className="font-semibold">{b.name}</p>
              <p className="mt-2 font-bold">{naira(b.total)}</p>
            </div>
          </div>
          <p className="bg-zinc-100 px-5 py-3 text-[11px] text-zinc-500">
            {CINEMA.address}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <a
          className="btn-ghost justify-center text-sm"
          target="_blank"
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
        >
          Share on WhatsApp
        </a>
        <button
          className="btn-ghost justify-center text-sm"
          disabled={saving}
          onClick={saveImage}
        >
          {saving ? "Saving…" : "Save as image"}
        </button>
        <Link href="/" className="btn-primary col-span-2 justify-center">
          Back to movies
        </Link>
      </div>
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-zinc-400">{k}</p>
      <p className="font-bold">{v}</p>
    </div>
  );
}
