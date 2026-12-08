import { Suspense } from "react";
import BookingFlow from "./BookingFlow";

type Params = Promise<{ filmId: string; date: string; time: string }>;

async function Inner({ params }: { params: Params }) {
  const { filmId, date, time } = await params;
  return <BookingFlow filmId={filmId} date={date} time={`${time.slice(0, 2)}:${time.slice(2, 4)}`} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="py-32" />}>
      <Inner params={params} />
    </Suspense>
  );
}
