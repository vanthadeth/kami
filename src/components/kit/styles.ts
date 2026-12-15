// Shared class names, so every screen looks and behaves the same.
// Change a style here once instead of in every file.

// Keyboard focus ring: a clear blue outline, only when using the keyboard.
export const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// Text input: tall enough to tap, follows light/dark colours.
export const field = `h-12 w-full rounded-xl border border-(--k-field) bg-(--k-card) px-3 text-base text-(--k-text) ${focus}`;
