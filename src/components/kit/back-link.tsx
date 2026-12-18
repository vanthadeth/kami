import { PendingLink } from "../pending-link";
import { focus } from "./styles";

// "Back" link at the top of a sub page. It locks after one tap and shows a spinner, like every link.
export function BackLink({ href, label, status }: { href: string; label: string; status: string }) {
  return (
    <PendingLink href={href} status={status}
      icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
      className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
      <span>{label}</span>
    </PendingLink>
  );
}
