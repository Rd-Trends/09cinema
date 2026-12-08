# 09 Cinema — concept demo

A clickable demo of online showtimes, seat booking, snacks, payment and e-tickets for
[09 Cinema, Ado-Ekiti](https://www.instagram.com/09cinemang/). Built by Daniel Ikoyo as a pitch.

**No backend, no database.** Films, showtimes and bookings live in `src/lib/data.ts` and the
browser's localStorage. Sold seats and box-office figures are simulated.

## Tour
| Page | What it shows |
|---|---|
| `/` | Featured film, now showing, today's schedule per hall, coming soon, experiences, visit info |
| `/films/[id]` | Details, 7-day date picker, showtimes per hall with seats left |
| `/book/...` | Seat map (10×10, centre aisle, VIP back rows, wheelchair spaces) → snacks → details → pay → e-ticket |
| `/experiences` | Paint & Sip booking + payment, private screening enquiry, events (MKO screening, watch parties) |
| `/my-tickets` | Tickets booked on this device |
| `/admin` | Staff area — PIN **0909**. Today's sales & occupancy, bookings + check-in, edit films/showtimes, enquiries, reset demo |

## Payments
A built-in demo checkout (bank transfer, card, USSD) stands in for a real payment provider; no money moves.
The production build would plug in Paystack or Flutterwave with server-side payment verification.

## Run / deploy
```bash
npm install
npm run dev          # http://localhost:3000
```
Deploy: push to GitHub → import in Vercel (Hobby plan) → deploy. No environment variables needed.
Vercel Hobby is for non-commercial use, so the production site should move to a paid plan.
