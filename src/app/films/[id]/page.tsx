import { Suspense } from "react";
import FilmView from "./FilmView";

type Params = Promise<{ id: string }>;

async function Inner({ params }: { params: Params }) {
  const { id } = await params;
  return <FilmView id={id} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="py-32" />}>
      <Inner params={params} />
    </Suspense>
  );
}
