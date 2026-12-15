import { focus } from "./styles";

type Props = {
  checked: boolean;
  onChange: (next: boolean, event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Name for screen readers when there is no visible label to point at. */
  label?: string;
  /** id of the visible label text. */
  labelledBy?: string;
  /** Something drawn inside the round thumb, such as a sun or moon icon. */
  thumb?: React.ReactNode;
};

// On/off switch. Takes effect at once, so label it with what is on, not "Enable".
export function Switch({ checked, onChange, label, labelledBy, thumb }: Props) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} aria-labelledby={labelledBy} onClick={(e) => onChange(!checked, e)}
      className={`flex h-8 w-[58px] shrink-0 items-center rounded-full p-[3px] ${checked ? "bg-[#00A8FF]" : "bg-(--k-field)"} ${focus}`}>
      <span className={`flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(15,42,68,0.3)] ${checked ? "ml-[26px]" : ""}`}>{thumb}</span>
    </button>
  );
}
