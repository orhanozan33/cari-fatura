import { useState } from "react";
import { useApp } from "./store";
import { Button, cx } from "./ui";
import { InvoiceArt, LedgerArt, PaymentArt } from "./Illustrations";

const STEPS = [
  { title: "Faturalar saniyeler içinde", text: "Her satış otomatik olarak faturaya dönüşür. Numara, tarih ve tutar sizin yerinize tutulur.", Art: InvoiceArt },
  { title: "Cari takip tek bakışta", text: "Hangi müşterinin ne kadar borcu olduğunu görün; veresiye defteri artık telefonunuzda.", Art: LedgerArt },
  { title: "Ödemeler kayıt altında", text: "Tahsilatı tek dokunuşla işaretleyin, fatura ödendi olur ve müşterinin bakiyesi kapanır.", Art: PaymentArt },
];

export default function Onboarding() {
  const { completeOnboarding } = useApp();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f8fafc]" data-testid="onboarding-screen">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <span className="text-[17px] font-bold tracking-tight text-[#1f3a5f]">InvoiceBank</span>
        {!last && (
          <Button variant="text" className="px-3" onClick={completeOnboarding} data-testid="onboarding-skip-button">
            Atla
          </Button>
        )}
      </div>
      <div key={i} className="flex flex-1 flex-col overflow-y-auto px-5 animate-fade-up">
        <div className="h-[46%] min-h-[240px]">
          <step.Art />
        </div>
        <p className="mt-7 text-xs font-semibold uppercase tracking-wider text-slate-500" data-testid="onboarding-step-label">
          Adım {i + 1} / {STEPS.length}
        </p>
        <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight text-slate-900" data-testid="onboarding-title">
          {step.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{step.text}</p>
      </div>
      <div className="shrink-0 px-5 pb-6 pt-4">
        <div className="mb-5 flex justify-center gap-2">
          {STEPS.map((s, k) => (
            <button
              key={s.title}
              aria-label={`Adım ${k + 1}`}
              data-testid={`onboarding-dot-${k}`}
              onClick={() => setI(k)}
              className="flex h-6 items-center"
            >
              <span className={cx("block h-2 rounded-full transition-[width,background-color] duration-300", k === i ? "w-6 bg-[#1f3a5f]" : "w-2 bg-slate-300")} />
            </button>
          ))}
        </div>
        <Button className="h-[52px] w-full" onClick={() => (last ? completeOnboarding() : setI(i + 1))} data-testid="onboarding-next-button">
          {last ? "Başla" : "Devam"}
        </Button>
      </div>
    </div>
  );
}
