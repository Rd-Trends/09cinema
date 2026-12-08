import type { Film } from "@/lib/data";

/** Uses a real poster if one is set in admin, otherwise a typographic poster. */
export function Poster({ film, className = "" }: { film: Film; className?: string }) {
  const [a, b] = film.palette;
  if (film.posterUrl)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={film.posterUrl} alt={film.title} className={`aspect-[2/3] w-full rounded-xl object-cover ${className}`} />
    );
  return (
    <div
      className={`relative flex aspect-[2/3] w-full flex-col justify-end overflow-hidden rounded-xl p-4 ${className}`}
      style={{ background: `radial-gradient(120% 80% at 70% 10%, ${b}cc 0%, transparent 55%), linear-gradient(160deg, ${a} 0%, #07070a 100%)` }}
    >
      <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(45deg,#fff_0_1px,transparent_1px_9px)]" />
      <span className="absolute right-3 top-3 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-bold text-white/90">{film.rating}</span>
      <p className="relative text-[10px] font-semibold uppercase tracking-[0.25em] text-white/70">{film.genre}</p>
      <h3 className="font-display relative mt-1 text-[clamp(1.4rem,4.5vw,2rem)] leading-[0.95] text-white drop-shadow">
        {film.title}
      </h3>
    </div>
  );
}
