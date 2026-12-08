import { useState } from "react";
import { Lock } from "lucide-react";
import { useApp } from "./store";
import { Button } from "./ui";
import { Keypad, PinDots } from "./Keypad";

export default function PinLock() {
  const { user, unlock, logout } = useApp();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const onInput = (v) => {
    if (error) return;
    setPin(v);
    if (v.length === 4 && !unlock(v)) {
      setError(true);
      setTimeout(() => {
        setPin("");
        setError(false);
      }, 600);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f8fafc] px-5 pb-6 pt-14" data-testid="pin-lock-screen">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e8eef6] text-[#1f3a5f]">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-[24px] font-bold text-slate-900">PIN kodunuzu girin</h1>
        <p className="mt-1 text-sm text-slate-500">{user.business}</p>
        <div className="mt-8">
          <PinDots value={pin} error={error} />
        </div>
        <p className="mt-3 h-5 text-sm text-red-700" role="alert" data-testid="pin-lock-error">
          {error ? "PIN hatalı, tekrar deneyin." : ""}
        </p>
      </div>
      <div className="mt-auto">
        <Keypad value={pin} onChange={onInput} />
        <Button variant="text" className="mt-4 w-full" onClick={logout} data-testid="pin-lock-logout-button">
          Farklı hesapla giriş yap
        </Button>
      </div>
    </div>
  );
}
