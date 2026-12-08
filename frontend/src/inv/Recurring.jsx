import { useState } from "react";
import { Plus, Repeat } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, fmtDay, num, round2, FREQ } from "./store";
import { Badge, Button, Card, Empty, Field, Select, Sheet, Toggle, cx, inputCls } from "./ui";

export default function Recurring({ onClose }) {
  const { biz, addRecurring, toggleRecurring, removeRecurring, runRecurringNow, guard } = useApp();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ customerId: biz.customers[0]?.id || "", title: "", amount: "", freq: "monthly" });
  const cur = biz.setup.currency;
  const valid = f.customerId && f.title.trim() && num(f.amount) > 0;

  const save = guard("manager", () => {
    const next = new Date();
    if (f.freq === "weekly") next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    addRecurring({ customerId: f.customerId, title: f.title.trim(), amount: round2(num(f.amount)), freq: f.freq, nextDate: next.toISOString() });
    toast.success("Tekrarlayan fatura oluşturuldu");
    setAdding(false);
    setF({ ...f, title: "", amount: "" });
  });

  const footer = adding ? (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="outline" onClick={() => setAdding(false)} data-testid="recurring-cancel-button">Vazgeç</Button>
      <Button disabled={!valid} onClick={save} data-testid="recurring-save-button">Kaydet</Button>
    </div>
  ) : (
    <Button className="h-[52px] w-full" disabled={!biz.customers.length} onClick={() => setAdding(true)} data-testid="recurring-add-button">
      <Plus className="h-5 w-5" /> Tekrarlayan fatura ekle
    </Button>
  );

  return (
    <Sheet title="Tekrarlayan faturalar" onClose={onClose} footer={footer} testId="recurring-sheet">
      {adding ? (
        <div className="space-y-4 px-5 py-5" data-testid="recurring-form">
          <Field label="Müşteri" id="recurring-customer">
            <Select id="recurring-customer" value={f.customerId} onChange={(v) => setF({ ...f, customerId: v })} options={biz.customers.map((c) => ({ value: c.id, label: c.name }))} />
          </Field>
          <Field label="Açıklama" id="recurring-title">
            <input id="recurring-title" value={f.title} placeholder="Örn. Aylık bakım hizmeti" onChange={(e) => setF({ ...f, title: e.target.value })} className={inputCls} data-testid="recurring-title-input" />
          </Field>
          <Field label={`Tutar (${cur})`} id="recurring-amount">
            <input id="recurring-amount" inputMode="decimal" value={f.amount} placeholder="0,00" onChange={(e) => setF({ ...f, amount: e.target.value })} className={inputCls} data-testid="recurring-amount-input" />
          </Field>
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-slate-600">Sıklık</span>
            <div className="grid grid-cols-2 gap-2" role="radiogroup">
              {Object.entries(FREQ).map(([v, l]) => (
                <button key={v} role="radio" aria-checked={f.freq === v} onClick={() => setF({ ...f, freq: v })} data-testid={`recurring-freq-${v}`} className={cx("min-h-[52px] rounded-xl border text-[15px] font-semibold transition-colors", f.freq === v ? "border-[#1f3a5f] bg-[#e8eef6] text-[#1f3a5f]" : "border-slate-200 bg-white text-slate-700")}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">Fatura her dönem otomatik kesilir, müşterinin carisine işlenir ve bildirim merkezine düşer.</p>
        </div>
      ) : (
        <div className="space-y-3 py-5">
          {biz.recurring.length === 0 ? (
            <Empty icon={Repeat} title="Tekrarlayan fatura yok" text="Abonelik, kira veya düzenli hizmetler için otomatik fatura kurun." testId="recurring-empty" />
          ) : (
            biz.recurring.map((r) => {
              const cust = biz.customers.find((c) => c.id === r.customerId);
              return (
                <Card key={r.id} className="mx-5 p-4" data-testid={`recurring-row-${r.id}`}>
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold text-slate-900">{r.title}</p>
                      <p className="text-[13px] text-slate-500">{cust?.name}</p>
                      <p className="tnum mt-1 text-[17px] font-bold text-slate-900">{fmt(r.amount, cur)} <span className="text-xs font-medium text-slate-500">/ {FREQ[r.freq].toLocaleLowerCase("tr-TR")}</span></p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <Badge tone={r.active ? "success" : "neutral"}>{r.active ? "Etkin" : "Duraklatıldı"}</Badge>
                        <span>Sonraki: {fmtDay(r.nextDate)}</span>
                      </div>
                    </div>
                    <Toggle checked={r.active} onChange={guard("manager", () => toggleRecurring(r.id))} testId={`recurring-toggle-${r.id}`} label="Etkin" />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button variant="outline" className="h-11 min-h-0 px-2 text-sm" onClick={guard("manager", () => { runRecurringNow(r.id); toast.success("Fatura şimdi kesildi"); })} data-testid={`recurring-run-${r.id}`}>Şimdi fatura kes</Button>
                    <Button variant="danger" className="h-11 min-h-0 px-2 text-sm" onClick={guard("manager", () => removeRecurring(r.id))} data-testid={`recurring-remove-${r.id}`}>Sil</Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </Sheet>
  );
}
