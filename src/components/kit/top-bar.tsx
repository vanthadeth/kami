import Image from "next/image";

// The bar at the top of every signed-in page: logo, a middle slot (the business switcher inside a business,
// otherwise the KAMI name) and the account menu on the right. 64px tall, fixed to the top while the page scrolls.
export function TopBar({ center, children }: { center?: React.ReactNode; children: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-(--k-line2) bg-(--k-card) px-4 md:px-10">
      <Image src="/icons/icon.svg" alt="KAMI" width={32} height={32} priority />
      {center ?? <span className="flex-1 text-[17px] font-bold tracking-[4px]">KAMI</span>}
      {children}
    </header>
  );
}
