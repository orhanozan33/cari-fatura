import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt } from "./store";
import InvoiceHeader, { COLORS, LAYOUTS } from "./InvoiceHeader";
import { Button, Card, Sheet, cx } from "./ui";

const H = ({ children }) => <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{children}</p>;

export default function InvoiceStyle({ onClose }) {
  const { biz, updateSettings, guard } = useApp();
  const [st, setSt] = useState({ ...biz.settings.invoiceStyle });

  const save = guard("owner", () => {
    updateSettings((s) => { s.invoiceStyle = st; });
    toast.success("Fatura şablonu kaydedildi");
    onClose();
  });

  return (
    <Sheet title="Fatura şablonu" onClose={onClose} testId="invoice-style-sheet" footer={<Button className="h-[52px] w-full" onClick={save} data-testid="invoice-style-save-button">Şablonu kaydet</Button>}>
      <div className="space-y-5 px-5 py-5">
        <div>
          <H>Önizleme</H>
          <Card className="overflow-hidden" data-testid="invoice-style-preview">
            <InvoiceHeader style={st} />
            <div className="flex items-baseline justify-between p-4">
              <span className="font-semibold text-slate-700">Toplam</span>
              <span className="tnum text-[20px] font-bold" style={{ color: st.color }}>{fmt(99.98, biz.setup.currency)}</span>
            </div>
          </Card>
        </div>
        <div>
          <H>Renk</H>
          <div className="grid grid-cols-3 gap-2" role="radiogroup">
            {COLORS.map(([c, name]) => (
              <button key={c} role="radio" aria-checked={st.color === c} onClick={() => setSt({ ...st, color: c })} data-testid={`invoice-style-color-${c.slice(1)}`} className={cx("flex min-h-[52px] items-center gap-2 rounded-xl border bg-white px-3 text-left transition-colors", st.color === c ? "border-slate-900" : "border-slate-200")}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: c }}>{st.color === c && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}</span>
                <span className="text-[13px] font-semibold text-slate-800">{name}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <H>Düzen</H>
          <div className="space-y-2" role="radiogroup">
            {LAYOUTS.map(([id, name, desc]) => (
              <button key={id} role="radio" aria-checked={st.layout === id} onClick={() => setSt({ ...st, layout: id })} data-testid={`invoice-style-layout-${id}`} className={cx("flex min-h-[60px] w-full items-center justify-between rounded-xl border px-4 text-left transition-colors", st.layout === id ? "border-[#1f3a5f] bg-[#e8eef6]" : "border-slate-200 bg-white")}>
                <span>
                  <span className="block text-[15px] font-semibold text-slate-900">{name}</span>
                  <span className="block text-xs text-slate-500">{desc}</span>
                </span>
                {st.layout === id && <Check className="h-5 w-5 text-[#1f3a5f]" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
