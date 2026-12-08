// Seed data for the concept demo. Everything here is editable from /admin
// (saved to the browser's localStorage) — no database.

export const CINEMA = {
  name: "09 Cinema",
  tagline: "...where stories come alive",
  claim: "The first cinema in Ekiti State",
  address: "1st Floor, Obafemi Awolowo Civic Centre, Fajuyi, Ado-Ekiti (opposite Government House)",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Obafemi+Awolowo+Civic+Centre+Fajuyi+Ado-Ekiti",
  hours: "Open daily · 10:00am – 10:00pm",
  phone: "+234 703 302 0407",
  whatsapp: "2347033020407",
  instagram: "https://www.instagram.com/09cinemang/",
};

export const DEVELOPER = {
  name: "Daniel Ikoyo",
  phone: "+234 816 182 7754",
  whatsapp: "2348161827754",
  email: "dannirolands@gmail.com",
  site: "https://dev-rd.vercel.app",
};

export const PRICES = { regular: 10_000, vip: 15_000 };

export type Hall = { id: string; name: string };
export const HALLS: Hall[] = [
  { id: "h1", name: "Hall 1" },
  { id: "h2", name: "Hall 2" },
];

export type Screening = { hallId: string; time: string }; // "HH:MM"

export type Film = {
  id: string;
  title: string;
  genre: string;
  rating: string; // NFVCB-style classification
  runtime: number; // minutes
  releaseDate: string; // YYYY-MM-DD
  synopsis: string;
  cast: string;
  language: string;
  posterUrl?: string;
  // generated poster colours when no posterUrl
  palette: [string, string];
  screenings: Screening[];
  featured?: boolean;
};

export const SEED_FILMS: Film[] = [
  {
    id: "baba-segis-wives",
    title: "The Secret Lives of Baba Segi's Wives",
    genre: "Drama · Comedy",
    rating: "15",
    runtime: 125,
    releaseDate: "2026-12-04",
    synopsis:
      "When Baba Segi takes a fourth wife — Bolanle, a quiet university graduate — the carefully kept secrets of his loud, proud Ibadan household begin to unravel. EbonyLife's adaptation of Lola Shoneyin's beloved novel.",
    cast: "Faithia Williams, Nancy Isime",
    language: "English · Yoruba",
    palette: ["#0f5132", "#c9a227"],
    screenings: [
      { hallId: "h1", time: "11:00" },
      { hallId: "h1", time: "14:00" },
      { hallId: "h1", time: "17:00" },
      { hallId: "h1", time: "19:45" },
    ],
    featured: true,
  },
  {
    id: "sunrise-on-the-reaping",
    title: "The Hunger Games: Sunrise on the Reaping",
    genre: "Action · Sci-Fi",
    rating: "15",
    runtime: 140,
    releaseDate: "2026-11-20",
    synopsis:
      "Sixty-four years before Katniss, the 50th Hunger Games — the second Quarter Quell — doubles the number of tributes. A young Haymitch Abernathy from District 12 is reaped.",
    cast: "Joseph Zada, Whitney Peak, Jesse Plemons",
    language: "English",
    palette: ["#3b0d0d", "#e0662b"],
    screenings: [
      { hallId: "h2", time: "16:00" },
      { hallId: "h2", time: "19:30" },
    ],
  },
  {
    id: "hexed",
    title: "Hexed",
    genre: "Animation · Family",
    rating: "PG",
    runtime: 100,
    releaseDate: "2026-11-25",
    synopsis:
      "Disney's new animated adventure for the whole family — perfect for a weekend outing with the kids. Matinee screenings only.",
    cast: "Walt Disney Animation Studios",
    language: "English",
    palette: ["#2b1b5a", "#7c5cff"],
    screenings: [
      { hallId: "h2", time: "10:30" },
      { hallId: "h2", time: "13:00" },
    ],
  },
  {
    id: "avengers-doomsday",
    title: "Avengers: Doomsday",
    genre: "Action · Superhero",
    rating: "12A",
    runtime: 150,
    releaseDate: "2026-12-18",
    synopsis:
      "Earth's mightiest heroes assemble again as Victor von Doom rises. Opening night watch party at 09 Cinema.",
    cast: "Robert Downey Jr., Chris Hemsworth, Letitia Wright",
    language: "English",
    palette: ["#111827", "#16a34a"],
    screenings: [
      { hallId: "h1", time: "20:00" },
      { hallId: "h2", time: "21:00" },
    ],
  },
  {
    id: "dune-part-three",
    title: "Dune: Part Three",
    genre: "Sci-Fi · Epic",
    rating: "12A",
    runtime: 155,
    releaseDate: "2026-12-18",
    synopsis:
      "Paul Atreides' story continues in Denis Villeneuve's conclusion to the Dune saga.",
    cast: "Timothée Chalamet, Zendaya, Robert Pattinson",
    language: "English",
    palette: ["#3a2410", "#d9a35b"],
    screenings: [{ hallId: "h2", time: "18:00" }],
  },
];

export type Extra = { id: string; name: string; desc: string; price: number };
export const EXTRAS: Extra[] = [
  { id: "large-upgrade", name: "Large combo upgrade", desc: "Make your included popcorn & drink large", price: 2_500 },
  { id: "coffee", name: "Barista coffee", desc: "Cappuccino, latte or americano", price: 2_500 },
  { id: "pastry", name: "Fresh pastry", desc: "From our in-house pastry chef", price: 3_000 },
  { id: "popcorn", name: "Extra popcorn", desc: "Salted, sweet or caramel", price: 3_000 },
  { id: "water", name: "Bottled water", desc: "75cl", price: 500 },
];

export const PAINT_SIP = {
  price: 15_000,
  slots: ["12:00", "15:00", "18:00"],
  capacityPerSlot: 16,
  includes: ["Canvas, easel & paints", "Guided session (2 hrs)", "A drink of your choice", "Take your painting home"],
};

export type CinemaEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  blurb: string;
  price?: number;
  example?: boolean;
};

export const EVENTS: CinemaEvent[] = [
  {
    id: "avengers-opening",
    title: "Avengers: Doomsday — Opening Night Watch Party",
    date: "2026-12-18",
    time: "20:00",
    blurb: "Costumes encouraged. Ticket comes with popcorn and drinks.",
    price: 10_000,
    example: true,
  },
  {
    id: "baba-segi-watch-party",
    title: "Baba Segi's Wives Watch Party",
    date: "2026-12-06",
    time: "17:00",
    blurb: "Ticket came with popcorn and drinks. A full house for EbonyLife's new film.",
    price: 10_000,
  },
  {
    id: "mko-screening",
    title: "MKO — Screening & Fireside Chat",
    date: "2026-11-20",
    time: "16:00",
    blurb:
      "A special screening of “MKO” followed by a fireside chat with former Ekiti State Governor, Dr Kayode Fayemi. Hosted with the Amandla Institute.",
  },
];
