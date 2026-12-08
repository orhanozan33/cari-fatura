import { CheckCircle2, FileText } from "lucide-react";
import { Badge } from "./ui";

const Frame = ({ children }) => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[28px] bg-[#e8eef6]">
    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[28px] border-white/50" />
    <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-white/40" />
    <div className="relative w-[78%]">{children}</div>
  </div>
);

export const InvoiceArt = () => (
  <Frame>
    <div className="receipt rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_30px_-12px_rgba(31,58,95,0.35)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1f3a5f] text-white">
            <FileText className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold text-slate-900">INV-0004</span>
        </div>
        <Badge tone="success">Ödendi</Badge>
      </div>
      <div className="mt-4 space-y-2">
        {[["Zeytinyağı 1 L × 2", "49,98"], ["Türk kahvesi × 4", "50,00"]].map(([a, b]) => (
          <div key={a} className="flex justify-between text-xs text-slate-600">
            <span>{a}</span>
            <span className="tnum">CA${b}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between border-t border-dashed border-slate-300 pt-3 text-sm font-bold text-slate-900">
        <span>Toplam</span>
        <span className="tnum">CA$99,98</span>
      </div>
    </div>
  </Frame>
);

export const LedgerArt = () => (
  <Frame>
    <div className="space-y-2.5">
      {[["AY", "Ayşe Yılmaz", "CA$99,98", "Açık alacak", "warning"], ["MD", "Mehmet Demir", "CA$0,00", "Bakiye yok", "success"], ["KM", "Kuzey Market", "CA$0,00", "Bakiye yok", "success"]].map(([i, n, a, l, t]) => (
        <div key={n} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8eef6] text-xs font-bold text-[#1f3a5f]">{i}</span>
          <span className="flex-1 text-sm font-semibold text-slate-800">{n}</span>
          <div className="text-right">
            <div className="tnum text-sm font-bold text-slate-900">{a}</div>
            <Badge tone={t}>{l}</Badge>
          </div>
        </div>
      ))}
    </div>
  </Frame>
);

export const PaymentArt = () => (
  <Frame>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-[0_12px_30px_-12px_rgba(31,58,95,0.35)]">
      <CheckCircle2 className="mx-auto h-11 w-11 text-[#166534]" />
      <p className="mt-3 text-sm font-semibold text-slate-600">Tahsilat alındı</p>
      <p className="tnum mt-1 text-[28px] font-bold text-slate-900">CA$99,98</p>
      <p className="mt-1 text-xs text-slate-500">Ayşe Yılmaz · INV-0004</p>
      <div className="mt-4 flex justify-center gap-2">
        <Badge tone="success">Ödendi</Badge>
        <Badge tone="neutral">Cari kapandı</Badge>
      </div>
    </div>
  </Frame>
);
