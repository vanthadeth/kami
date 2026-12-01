import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Placeholder: the app launcher for a business comes in a later chunk.
export default async function BusinessHome({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: biz } = await supabase.from("businesses").select("name").eq("id", id).maybeSingle();
  if (!biz) notFound();
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-bold">{biz.name}</h1>
      <p className="text-base text-[#4A5D70]">Your apps will show up here soon.</p>
      <Link href={`/b/${id}/subscription`} className="text-sm font-semibold text-[#0069A8] underline">Subscription</Link>
      <Link href="/" className="text-sm font-semibold text-[#0069A8] underline">All businesses</Link>
    </main>
  );
}
