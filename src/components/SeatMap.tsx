"use client";

import { COLS, ROWS, WHEELCHAIR, isVip } from "@/lib/utils";

export function SeatMap({
  taken,
  selected,
  onToggle,
}: {
  taken: Set<string>;
  selected: string[];
  onToggle: (seat: string) => void;
}) {
  return (
    <div>
      <div className="mx-auto mb-6 w-4/5">
        <div className="h-2 rounded-[50%] bg-gradient-to-b from-white/70 to-transparent shadow-[0_8px_30px_rgba(255,255,255,0.25)]" />
        <p className="mt-2 text-center text-[10px] uppercase tracking-[0.4em] text-white/40">Screen</p>
      </div>
      <div className="mx-auto w-fit space-y-1.5">
        {ROWS.map((r) => (
          <div key={r} className={`flex items-center gap-1 ${isVip(`${r}1`) && r === "I" ? "mt-4" : ""}`}>
            <span className="w-4 text-center text-[10px] text-white/40">{r}</span>
            {Array.from({ length: COLS }, (_, i) => {
              const seat = `${r}${i + 1}`;
              const isTaken = taken.has(seat);
              const isSel = selected.includes(seat);
              const vip = isVip(seat);
              const wc = WHEELCHAIR.includes(seat);
              return (
                <span key={seat} className={`flex ${i === 4 ? "mr-4" : ""}`}>
                  <button
                    aria-label={`Seat ${seat}${vip ? " VIP" : ""}${wc ? " wheelchair space" : ""}${isTaken ? " taken" : ""}`}
                    disabled={isTaken}
                    onClick={() => onToggle(seat)}
                    className={`flex h-6 w-6 items-center justify-center rounded-t-md rounded-b-sm text-[9px] font-bold transition sm:h-7 sm:w-7 ${
                      isSel
                        ? "bg-red-600 text-white ring-2 ring-red-300"
                        : isTaken
                          ? "cursor-not-allowed bg-white/10 text-transparent"
                          : vip
                            ? "bg-amber-400/80 text-black/60 hover:bg-amber-300"
                            : wc
                              ? "bg-sky-500/80 text-white hover:bg-sky-400"
                              : "bg-white/70 text-black/50 hover:bg-white"
                    }`}
                  >
                    {wc && !isSel ? "♿" : isSel ? "✓" : i + 1}
                  </button>
                </span>
              );
            })}
            <span className="w-4 text-center text-[10px] text-white/40">{r}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] text-white/60">
        <Legend cls="bg-white/70" label="Regular" />
        <Legend cls="bg-amber-400/80" label="VIP" />
        <Legend cls="bg-sky-500/80" label="Wheelchair" />
        <Legend cls="bg-red-600" label="Your pick" />
        <Legend cls="bg-white/10" label="Taken" />
      </div>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-sm ${cls}`} /> {label}
    </span>
  );
}
