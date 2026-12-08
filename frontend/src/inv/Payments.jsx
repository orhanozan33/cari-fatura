import { CreditCard, Vault } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, fmtDate, METHODS } from "./store";
import { syncStripe } from "./api";
import { Badge, Button, Card, Empty, Sheet } from "./ui";

export default function Payments({ onClose, openSheet }) {
  const app = useApp();
  const { biz } = app;
  const check = async () => {
    const n = await syncStripe(app);
    toast.success(n ? `${n} ödeme tamamlandı` : "Henüz ödenmedi");
  };
  const cur = biz.setup.currency;

  const footer = (
    <Button className="h-[52px] w-full" onClick={() => openSheet({ type: "collect" })} data-testid="payments-collect-button">
      <CreditCard className="h-5 w-5" /> Ödeme al
    </Button>
  );

  return (
    <Sheet title="Ödemeler" onClose={onClose} footer={footer} testId="payments-sheet">
      <div className="space-y-3 py-5">
        <div className="px-5">
          <Button variant="outline" className="w-full" onClick={() => openSheet({ type: "cashClose" })} data-testid="payments-cash-close-button">
            <Vault className="h-4 w-4" /> Günlük kasa özeti
          </Button>
        </div>
        {biz.payments.length === 0 ? (
          <Empty icon={CreditCard} title="Henüz ödeme yok" text="Kart, Tap to Pay, link veya nakit ile ödeme alın." testId="payments-empty" />
        ) : (
          biz.payments.map((p) => (
            <Card key={p.id} className="mx-5 p-4" data-testid={`payment-row-${p.id}`}>
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-slate-900">{p.customerName}</p>
                  <p className="text-[13px] text-slate-500">{METHODS[p.method]}{p.invoiceNo ? ` · ${p.invoiceNo}` : ""}</p>
                  <p className="text-xs text-slate-400">{fmtDate(p.date)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tnum text-[17px] font-bold text-slate-900">{fmt(p.amount, cur)}</p>
                  <Badge tone={p.status === "pending" ? "warning" : p.status === "expired" || p.amount < 0 ? "neutral" : "success"}>{p.status === "pending" ? "Bekliyor" : p.status === "expired" ? "Süresi doldu" : p.amount < 0 ? "İade" : "Tamamlandı"}</Badge>
                </div>
              </div>
              {p.status === "pending" && (
                <Button variant="outline" className="mt-3 h-11 min-h-0 w-full text-sm" onClick={check} data-testid={`payment-settle-${p.id}`}>
                  Ödeme durumunu kontrol et
                </Button>
              )}
            </Card>
          ))
        )}
      </div>
    </Sheet>
  );
}
