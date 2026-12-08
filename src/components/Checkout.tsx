"use client";

import { useState } from "react";
import { naira } from "@/lib/utils";
import { makeRef } from "@/lib/store";

const PAYSTACK_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;

declare global {
  interface Window {
    PaystackPop?: new () => {
      newTransaction: (o: {
        key: string;
        email: string;
        amount: number;
        reference?: string;
        metadata?: unknown;
        onSuccess: (t: { reference: string }) => void;
        onCancel: () => void;
      }) => void;
    };
  }
}

function loadPaystack(): Promise<void> {
  if (window.PaystackPop) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://js.paystack.co/v2/inline.js";
    s.onload = () => res();
    s.onerror = () => rej(new Error("Could not load Paystack"));
    document.body.appendChild(s);
  });
}

/**
 * Pays with Paystack (test mode) when NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY is set,
 * otherwise shows a built-in demo checkout. No real money moves either way.
 */
export function PayButton({
  amount,
  email,
  refPrefix = "09C",
  onPaid,
  disabled,
}: {
  amount: number;
  email: string;
  refPrefix?: string;
  onPaid: (ref: string) => void;
  disabled?: boolean;
}) {
  const [demoRef, setDemoRef] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setError("");
    const reference = makeRef(refPrefix);
    if (!PAYSTACK_KEY) return setDemoRef(reference);
    try {
      setLoading(true);
      await loadPaystack();
      new window.PaystackPop!().newTransaction({
        key: PAYSTACK_KEY,
        email,
        amount: amount * 100, // kobo
        reference,
        onSuccess: () => onPaid(reference),
        onCancel: () => setLoading(false),
      });
    } catch {
      setLoading(false);
      setDemoRef(reference);
    }
  }

  return (
    <>
      <button className="btn-primary w-full justify-center py-3.5 text-base" disabled={disabled || loading} onClick={pay}>
        {loading ? "Opening secure checkout…" : `Pay ${naira(amount)}`}
      </button>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      <p className="mt-2 text-center text-[11px] text-white/40">
        {PAYSTACK_KEY ? "Secured by Paystack · TEST MODE — use test card 4084 0840 8408 4081" : "Demo checkout — no real money is charged"}
      </p>
      {demoRef && <DemoCheckout amount={amount} email={email} onClose={() => setDemoRef(null)} onPaid={() => onPaid(demoRef)} />}
    </>
  );
}

function DemoCheckout({ amount, email, onClose, onPaid }: { amount: number; email: string; onClose: () => void; onPaid: () => void }) {
  const [method, setMethod] = useState<"card" | "transfer" | "ussd">("transfer");
  const [stage, setStage] = useState<"form" | "processing">("form");
  const confirm = () => {
    setStage("processing");
    setTimeout(onPaid, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 sm:items-center" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-2xl bg-white text-zinc-900 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <p className="text-xs text-zinc-500">{email || "customer@email.com"}</p>
            <p className="text-lg font-bold">Pay <span className="text-emerald-600">{naira(amount)}</span></p>
          </div>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700">Demo</span>
        </div>
        {stage === "processing" ? (
          <div className="flex flex-col items-center gap-3 px-5 py-14">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
            <p className="text-sm text-zinc-600">Confirming payment…</p>
          </div>
        ) : (
          <div className="px-5 py-4">
            <div className="grid grid-cols-3 gap-2 text-sm">
              {(["transfer", "card", "ussd"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`rounded-lg border px-2 py-2 font-semibold ${method === m ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-zinc-200"}`}
                >
                  {m === "transfer" ? "Transfer" : m === "card" ? "Card" : "USSD"}
                </button>
              ))}
            </div>
            {method === "transfer" && (
              <div className="mt-4 rounded-xl bg-zinc-50 p-4 text-sm">
                <p className="text-zinc-500">Transfer {naira(amount)} to</p>
                <p className="mt-1 text-xl font-bold tracking-wider">9902 418 377</p>
                <p className="text-zinc-600">Demo Bank · 09 CINEMA CHECKOUT</p>
                <p className="mt-2 text-xs text-zinc-400">Account expires in 29:59</p>
              </div>
            )}
            {method === "card" && (
              <div className="mt-4 space-y-2">
                <input className="w-full rounded-lg border border-zinc-200 px-3 py-2.5" defaultValue="4084 0840 8408 4081" />
                <div className="grid grid-cols-2 gap-2">
                  <input className="rounded-lg border border-zinc-200 px-3 py-2.5" defaultValue="12 / 30" />
                  <input className="rounded-lg border border-zinc-200 px-3 py-2.5" defaultValue="408" />
                </div>
              </div>
            )}
            {method === "ussd" && (
              <div className="mt-4 rounded-xl bg-zinc-50 p-4 text-sm">
                <p className="text-zinc-500">Dial on your phone</p>
                <p className="mt-1 text-xl font-bold">*737*000*4821#</p>
              </div>
            )}
            <button onClick={confirm} className="mt-4 w-full rounded-lg bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700">
              {method === "transfer" ? "I've sent the money" : method === "card" ? `Pay ${naira(amount)}` : "I've completed the USSD"}
            </button>
            <p className="mt-3 text-center text-[11px] text-zinc-400">
              Demo checkout. In the live site this is Paystack (card, bank transfer, USSD).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
