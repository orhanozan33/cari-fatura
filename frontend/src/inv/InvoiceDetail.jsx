import { toast } from "sonner";
import { useApp, fmt, fmtDate, COUNTRIES } from "./store";
import { Badge, Button, Card, Sheet, STATUS } from "./ui";

const Mark = ({ src, label }) => (
  <div className="text-center">
    <div className="flex h-16 items-end justify-center">
      <img src={src} alt={label} className="max-h-16 max-w-[110px] object-contain" />
    </div>
    <p className="mt-1 border-t border-slate-200 pt-1 text-[11px] text-slate-500">{label}</p>
  </div>
);

export default function InvoiceDetail({ id, onClose }) {
  const { biz, user, markInvoicePaid } = useApp();
  const inv = biz.invoices.find((x) => x.id === id);
  const country = COUNTRIES.find((c) => c.code === biz.setup.country);
  const { logo, stamp, signature } = biz.settings;

  const pay = () => {
    markInvoicePaid(id);
    toast.success(`${inv.no} ödendi olarak işaretlendi`);
  };

  const footer = inv.status === "pending" && (
    <Button className="h-[52px] w-full" onClick={pay} data-testid="invoice-mark-paid-button">
      Tahsilat al · {fmt(inv.total, inv.currency)}
    </Button>
  );

  return (
    <Sheet title={inv.no} onClose={onClose} footer={footer} testId="invoice-detail-sheet">
      <div className="px-5 py-5">
        <Card className="receipt p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {logo && <img src={logo} alt="Logo" className="h-11 w-11 rounded-lg object-contain" />}
              <div>
                <p className="text-[15px] font-bold text-slate-900">{user.business}</p>
                <p className="text-xs text-slate-500">
                  {biz.setup.region}, {country?.name}
                </p>
              </div>
            </div>
            <Badge tone={STATUS[inv.status].tone} data-testid="invoice-detail-status">
              {STATUS[inv.status].label}
            </Badge>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-[13px]">
            <div>
              <p className="text-slate-500">Fatura no</p>
              <p className="font-semibold text-slate-900">{inv.no}</p>
            </div>
            <div>
              <p className="text-slate-500">Tarih</p>
              <p className="font-semibold text-slate-900">{fmtDate(inv.date)}</p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-500">Müşteri</p>
              <p className="font-semibold text-slate-900">{inv.customerName}</p>
            </div>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {inv.items.map((it) => (
              <div key={it.productId} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="text-slate-700">
                  {it.name} <span className="text-slate-400">× {it.qty}</span>
                </span>
                <span className="tnum shrink-0 font-medium text-slate-900">{fmt(it.price * it.qty, inv.currency)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-slate-300 pt-3">
            <span className="font-semibold text-slate-700">Toplam</span>
            <span className="tnum text-[22px] font-bold text-slate-900" data-testid="invoice-detail-total">
              {fmt(inv.total, inv.currency)}
            </span>
          </div>
          {(stamp || signature) && (
            <div className="mt-6 flex justify-end gap-6">
              {stamp && <Mark src={stamp} label="Kaşe" />}
              {signature && <Mark src={signature} label="İmza" />}
            </div>
          )}
        </Card>
      </div>
    </Sheet>
  );
}
