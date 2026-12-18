// The themed page every signed-in screen sits in: page colours (light or dark), language, full height.
// Put the top bar first, then the content.
export function PageShell({ theme, lang, className = "", children }: { theme: "light" | "dark"; lang: string; className?: string; children: React.ReactNode }) {
  return (
    <main data-theme={theme} lang={lang} className={`flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text) ${className}`}>
      {children}
    </main>
  );
}
