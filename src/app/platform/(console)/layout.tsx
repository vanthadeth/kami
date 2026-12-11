import { ConsoleNav } from "./console-nav";

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ConsoleNav />
      {children}
    </>
  );
}
