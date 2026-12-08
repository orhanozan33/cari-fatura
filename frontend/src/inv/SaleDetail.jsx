import { useState } from "react";
import { toast } from "sonner";
import { useApp, fmt, fmtDate } from "./store";
import { Badge, Button, Card, Note, Sheet, TYPE } from "./ui";

export const SALE_STATUS = {
  active: { label: "Geçerli", tone: "success" },
  cancelled: { label: "İptal edildi", tone: "neutral" },
  reversal: { label: "Ters kayıt", tone: "warning" },
};

export default function SaleDetail({ id, onClose, openSheet }) {
  const { biz, cancelSale, guard } = useApp();
  const [confirm, setConfirm] = useState(false);
  const s = biz.sales.find((x) => x.id === id);
  const reversal = biz.sales.find((x) => x.reversalOf === s.no);

  const cancel = guard("manager", () => {
    cancelSale(id);
    setConfirm(false);
    toast.success(`${s.no} iptal edildi, ters kayıt oluşturuldu`);
  });

  const footer = s.status === "active" && (
    confirm ? (
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => setConfirm(false)} data-testid="sale-cancel-abort-button">Vazgeç</Button>
        <Button variant="danger" onClick={cancel} data-testid="sale-cancel-confirm-button">Evet, iptal et</Button>
      </div>
    ) : (
      <Button variant="danger" className="w-full" onClick={() => setConfirm(true)} data-testid="sale-cancel-button">Satışı iptal et</Button>
    )
  );

  return (
    <Sheet title={`Satış ${s.no}`} onClose={onClose} footer={footer} testId="sale-detail-sheet">
      <div className="space-y-4 px-5 py-5">
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-bold tracking-wide text-[#1f3a5f]" data-testid="sale-detail-no">{s.no}</p>
              <p className="text-[17px] font-bold text-slate-900">{s.customerName}</p>
              <p className="text-xs text-slate-500">{fmtDate(s.date)}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge tone={TYPE[s.type].tone}>{TYPE[s.type].label}</Badge>
              <Badge tone={SALE_STATUS[s.status].tone} data-testid="sale-detail-status">{SALE_STATUS[s.status].label}</Badge>
            </div>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {s.items.map((it, i) => (
              <div key={i} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="text-slate-700">{it.name} <span className="text-slate-400">× {it.qty}</span></span>
                <span className="tnum shrink-0 font-medium text-slate-900">{fmt(it.price * it.qty, s.currency)}</span>
              </div>
            ))}
          </div>
          {s.tax !== 0 && (
            <div className="flex justify-between border-t border-slate-100 py-2 text-sm text-slate-600">
              <span>{s.taxName}</span>
              <span className="tnum">{fmt(s.tax, s.currency)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-dashed border-slate-300 pt-3">
            <span className="font-semibold text-slate-700">Toplam</span>
            <span className="tnum text-[22px] font-bold text-slate-900" data-testid="sale-detail-total">{fmt(s.total, s.currency)}</span>
          </div>
        </Card>
        {s.status === "active" && confirm && <Note testId="sale-cancel-note">İptal, kaydı silmez: {s.no} için ters hareket oluşturulur, stok geri eklenir{s.type === "carili" ? " ve cari bakiye düzeltilir" : ""}.</Note>}
        {s.status === "cancelled" && <Note testId="sale-cancelled-note">Bu satış {reversal?.no} numaralı ters kayıtla iptal edildi. Stok ve cari hareketleri geri alındı.</Note>}
        {s.status === "reversal" && <Note testId="sale-reversal-note">Bu kayıt {s.reversalOf} numaralı satışın ters hareketidir.</Note>}
        <Button variant="outline" className="w-full" onClick={() => openSheet({ type: "invoice", id: s.invoiceId })} data-testid="sale-open-invoice-button">
          Faturayı görüntüle
        </Button>
      </div>
    </Sheet>
  );
}
