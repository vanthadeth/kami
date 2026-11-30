import Link from "next/link";
import { CreateBusinessForm } from "../create-form";

// Simple create step for now. The 4-step wizard replaces this in the next chunk.
export default function NewBusiness() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-5 px-4">
      <h1 className="text-2xl font-bold">Create a business</h1>
      <p className="text-base text-[#4A5D70]">Free for 90 days. No card needed.</p>
      <CreateBusinessForm />
      <Link href="/" className="text-sm font-semibold text-[#0069A8] underline">Back</Link>
    </main>
  );
}
