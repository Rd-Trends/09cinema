import { Suspense } from "react";
import TicketView from "./TicketView";

type Params = Promise<{ ref: string }>;

async function Inner({ params }: { params: Params }) {
  const { ref } = await params;
  return <TicketView ticketRef={ref} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="py-32" />}>
      <Inner params={params} />
    </Suspense>
  );
}
