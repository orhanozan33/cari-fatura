import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, round2, getQuota } from "./store";
import { Button, Card, Field, Select, Sheet, cx } from "./ui";

const Stepper = ({ id, qty, max, onChange }) => (
  <div className="flex items-center gap-1">
    <button aria-label="Azalt" data-testid={`new-sale-dec-${id}`} disabled={qty === 0} onClick={() => onChange(qty - 1)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40">
      <Minus className="h-4 w-4" />
    </button>
    <span className="tnum w-8 text-center text-base font-bold text-slate-900" data-testid={`new-sale-qty-${id}`}>
      {qty}
    </span>
    <button aria-label="Artır" data-testid={`new-sale-inc-${id}`} disabled={qty >= max} onClick={() => onChange(qty + 1)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1f3a5f]/30 bg-[#e8eef6] text-[#1f3a5f] transition-colors hover:bg-[#dbe5f1] disabled:opacity-40">
      <Plus className="h-4 w-4" />
    </button>
  </div>
);

export default function NewSale({ onClose, onDone, openSheet }) {
  const { biz, addSale } = useApp();
  const cur = biz.setup.currency;
  const tax = biz.settings.tax;
  const quota = getQuota(biz);
  const low = biz.settings.reminders.lowStock;
  const [customerId, setCustomerId] = useState("");
  const [type, setType] = useState("pesin");
  const [qty, setQty] = useState({});

  const items = biz.products.filter((p) => qty[p.id]).map((p) => ({ productId: p.id, name: p.name, price: p.price, qty: qty[p.id] }));
  const subtotal = round2(items.reduce((s, i) => s + i.price * i.qty, 0));
  const taxAmount = tax.enabled ? round2((subtotal * tax.rate) / 100) : 0;
  const total = round2(subtotal + taxAmount);
  const effType = customerId ? type : "pesin";

  const save = () => {
    const no = addSale({ customerId: customerId || null, type: effType, items });
    toast.success(`Satış kaydedildi · ${no}`);
    onDone();
  };

  const footer = quota.full ? (
    <>
      <p className="mb-3 text-[13px] text-amber-800" data-testid="new-sale-quota-full">Bu ayki ücretsiz {quota.limit} fatura kotanız doldu.</p>
      <Button className="h-[52px] w-full" onClick={() => openSheet({ type: "plan" })} data-testid="new-sale-upgrade-button">Planı yükselt</Button>
    </>
  ) : (
    <>
      {taxAmount > 0 && (
        <div className="mb-1 flex justify-between text-[13px] text-slate-500" data-testid="new-sale-tax">
          <span>{tax.name} %{tax.rate}</span>
          <span className="tnum">{fmt(taxAmount, cur)}</span>
        </div>
      )}
      <div className="mb-3 flex items-baseline justify-between">
        <span className="text-sm text-slate-500">Toplam ({cur})</span>
        <span className="tnum text-[24px] font-bold text-slate-900" data-testid="new-sale-total">
          {fmt(total, cur)}
        </span>
      </div>
      <Button className="h-[52px] w-full" disabled={!items.length} onClick={save} data-testid="new-sale-save-button">
        Satışı kaydet
      </Button>
    </>
  );

  return (
    <Sheet title="Yeni satış" onClose={onClose} footer={footer} testId="new-sale-sheet">
      <div className="space-y-5 px-5 py-5">
        <Field label="Müşteri" id="new-sale-customer">
          <Select id="new-sale-customer" value={customerId} onChange={setCustomerId} options={[{ value: "", label: "Peşin müşteri (kayıtsız)" }, ...biz.customers.map((c) => ({ value: c.id, label: c.name }))]} />
        </Field>
        <div>
          <span className="mb-1.5 block text-[13px] font-medium text-slate-600">Ödeme türü</span>
          <div className="grid grid-cols-2 gap-2" role="radiogroup">
            {[["pesin", "Peşin", "Ödeme şimdi alındı"], ["carili", "Carili", "Müşteri hesabına yazılır"]].map(([v, l, d]) => {
              const disabled = v === "carili" && !customerId;
              const active = effType === v;
              return (
                <button key={v} role="radio" aria-checked={active} disabled={disabled} onClick={() => setType(v)} data-testid={`new-sale-type-${v}`} className={cx("min-h-[64px] rounded-xl border p-3 text-left transition-colors disabled:opacity-50", active ? "border-[#1f3a5f] bg-[#e8eef6]" : "border-slate-200 bg-white")}>
                  <span className={cx("block text-[15px] font-semibold", active ? "text-[#1f3a5f]" : "text-slate-800")}>{l}</span>
                  <span className="block text-xs text-slate-500">{d}</span>
                </button>
              );
            })}
          </div>
          {!customerId && <p className="mt-2 text-xs text-slate-500">Carili satış için önce bir müşteri seçin.</p>}
        </div>
        <div>
          <span className="mb-1.5 block text-[13px] font-medium text-slate-600">Ürünler</span>
          {biz.products.length === 0 ? (
            <Button variant="outline" className="w-full" onClick={() => openSheet({ type: "products" })} data-testid="new-sale-add-products-button">Önce kataloğa ürün ekleyin</Button>
          ) : (
            <Card className="divide-y divide-slate-100">
              {biz.products.map((p) => (
                <div key={p.id} className="flex min-h-[72px] items-center gap-3 px-4 py-3" data-testid={`new-sale-product-${p.id}`}>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[15px] font-semibold text-slate-900">{p.name}</p>
                    <p className={cx("tnum mt-0.5 text-[13px]", p.stock <= low ? "text-amber-700" : "text-slate-500")}>
                      {fmt(p.price, cur)} · {p.stock === 0 ? "Stokta yok" : `Stok ${p.stock}`}
                    </p>
                  </div>
                  <Stepper id={p.id} qty={qty[p.id] || 0} max={p.stock} onChange={(n) => setQty({ ...qty, [p.id]: n })} />
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </Sheet>
  );
}
