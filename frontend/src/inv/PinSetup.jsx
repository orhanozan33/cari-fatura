import { useState } from "react";
import { toast } from "sonner";
import { useApp } from "./store";
import { Sheet } from "./ui";
import { Keypad, PinDots } from "./Keypad";

export default function PinSetup({ onClose }) {
  const { setPin } = useApp();
  const [first, setFirst] = useState(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const onInput = (v) => {
    if (error) return;
    setValue(v);
    if (v.length !== 4) return;
    if (!first) {
      setTimeout(() => {
        setFirst(v);
        setValue("");
      }, 200);
      return;
    }
    if (v === first) {
      setPin(v);
      toast.success("PIN kaydedildi");
      onClose();
      return;
    }
    setError(true);
    setTimeout(() => {
      setError(false);
      setFirst(null);
      setValue("");
    }, 600);
  };

  return (
    <Sheet title="PIN belirle" onClose={onClose} testId="pin-setup-sheet">
      <div className="flex min-h-full flex-col px-5 pb-6 pt-10">
        <div className="text-center">
          <h3 className="text-[22px] font-bold text-slate-900" data-testid="pin-setup-title">
            {first ? "PIN'i tekrar girin" : "4 haneli PIN girin"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">Uygulama her açıldığında bu PIN sorulur.</p>
          <div className="mt-8">
            <PinDots value={value} error={error} />
          </div>
          <p className="mt-3 h-5 text-sm text-red-700" role="alert">
            {error ? "PIN'ler eşleşmedi, baştan deneyin." : ""}
          </p>
        </div>
        <div className="mt-auto pt-6">
          <Keypad value={value} onChange={onInput} />
        </div>
      </div>
    </Sheet>
  );
}
