// Small brand logos for the sign-in buttons. Decorative: the button text names the provider.

export function GoogleLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" />
    </svg>
  );
}

export function FacebookLogo() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#FFFFFF" d="M13.4 19.5v-6.1h2.1l.3-2.4h-2.4V9.5c0-.7.2-1.2 1.2-1.2h1.3V6.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3V11H8.7v2.4h2.1v6.1h2.6z" />
    </svg>
  );
}

export function TelegramLogo() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#2AABEE" />
      <path fill="#FFFFFF" d="M5.5 11.7l10.9-4.2c.5-.2.9.1.8.9l-1.9 8.8c-.1.6-.5.8-1 .5l-2.8-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1l-6.6 4.1-2.8-.9c-.6-.2-.6-.6.2-.9z" />
    </svg>
  );
}

// Small flags for the language list (24 x 16).
export function Flag({ id }: { id: string }) {
  if (id !== "en" && id !== "km") {
    // No flag for other languages (a language is not a country): show its code instead.
    return (
      <span aria-hidden="true" className="flex h-4 w-6 shrink-0 items-center justify-center rounded-[3px] bg-(--k-line2) text-[9px] font-bold uppercase leading-none text-(--k-muted)">
        {id.slice(0, 2)}
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="flex h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(15,42,68,0.18)]">
      <svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true">
        {id === "en" ? (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1" />
            <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
          </>
        ) : (
          <>
            <rect width="24" height="16" fill="#032EA1" />
            <rect y="4" width="24" height="8" fill="#E00025" />
            <rect x="8" y="9" width="8" height="2" fill="#FFFFFF" />
            <rect x="9.5" y="6.5" width="5" height="2.5" fill="#FFFFFF" />
            <rect x="11" y="5" width="2" height="1.5" fill="#FFFFFF" />
          </>
        )}
      </svg>
    </span>
  );
}
