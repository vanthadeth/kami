import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { CreateBusinessForm } from "./business/create-form";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: businesses } = await supabase.from("businesses").select("id, name").order("created_at");
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? "there";

  return (
    <main className="kami-enter mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-6 px-4 text-center">
      <Image src="/icons/icon.svg" alt="KAMI" width={96} height={96} priority />
      <h1 className="text-3xl font-bold">Welcome, {name}</h1>
      {businesses?.length ? (
        <section aria-labelledby="biz-h" className="w-full text-left">
          <h2 id="biz-h" className="text-sm font-semibold text-[#4A5D70]">Your business</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {businesses.map((b) => (
              <li key={b.id} className="rounded-xl bg-white p-4 font-semibold shadow-sm">{b.name}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-[#4A5D70]">Your 90-day free trial has started.</p>
        </section>
      ) : (
        <>
          <p className="text-base text-[#4A5D70]">Let&apos;s set up your business. It is free for 90 days.</p>
          <CreateBusinessForm />
        </>
      )}
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          className="h-11 rounded-xl border border-[#B8C6D3] bg-white px-5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]"
        >
          Sign out
        </button>
      </form>
    </main>
  );
}
