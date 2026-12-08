import { Delete } from "lucide-react";
import { cx } from "./ui";

export const PinDots = ({ value, error }) => (
  <div className={cx("flex justify-center gap-4", error && "animate-shake")} data-testid="pin-dots">
    {[0, 1, 2, 3].map((i) => (
      <span key={i} className={cx("h-4 w-4 rounded-full border-2 transition-colors", i < value.length ? "border-[#1f3a5f] bg-[#1f3a5f]" : "border-slate-300 bg-white", error && "border-red-500")} />
    ))}
  </div>
);

export const Keypad = ({ value, onChange }) => {
  const press = (d) => value.length < 4 && onChange(value + d);
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  return (
    <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-3">
      {keys.map((k, i) =>
        k === "" ? (
          <span key={i} />
        ) : (
          <button
            key={k}
            data-testid={`keypad-${k}`}
            aria-label={k === "del" ? "Sil" : k}
            onClick={() => (k === "del" ? onChange(value.slice(0, -1)) : press(k))}
            className="flex h-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-2xl font-semibold text-slate-900 transition-[background-color,transform] active:scale-95 active:bg-[#e8eef6]"
          >
            {k === "del" ? <Delete className="h-6 w-6 text-slate-600" /> : k}
          </button>
        )
      )}
    </div>
  );
};
