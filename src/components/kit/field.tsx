import { field } from "./styles";

// Text input. Label it with a visible <label> above it, never placeholder text alone.
export function Input({ className = "", ...rest }: React.ComponentProps<"input">) {
  return <input {...rest} className={`${field} font-normal ${className}`} />;
}

const TEXTAREA = "rounded-xl border border-(--k-field) bg-(--k-card) p-3 text-base text-(--k-text)";

// Multi-line text field.
export function TextArea({ className = "", ...rest }: React.ComponentProps<"textarea">) {
  return <textarea {...rest} className={`${TEXTAREA} ${className}`} />;
}
