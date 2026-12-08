import { Check } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, getQuota, PLANS } from "./store";
import { Badge, Button, Card, Note, Sheet, cx } from "./ui";

export default function Plan({ onClose }) {
  const { biz, setPlan, guard } = useApp();
  const q = getQuota(biz);
  const pct = q.limit ? Math.min(100, (q.used / q.limit) * 100) : 100;

  return (
    <Sheet title="Abonelik" onClose={onClose} testId="plan-sheet">
      <div className="space-y-4 px-5 py-5">
        <Card className="p-4" data-testid="plan-quota">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500">Bu ayki fatura kotası</span>
            <Badge tone="primary">{q.plan.name}</Badge>
          </div>
          <p className="tnum mt-2 text-[24px] font-bold text-slate-900" data-testid="plan-quota-value">
            {q.used} <span className="text-[15px] font-medium text-slate-500">/ {q.limit ?? "sınırsız"}</span>
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-100">
            <div className={cx("h-2 rounded-full", q.full ? "bg-amber-600" : "bg-[#1f3a5f]")} style={{ width: `${q.limit ? pct : 100}%`, opacity: q.limit ? 1 : 0.25 }} />
          </div>
          {q.limit && <p className="mt-2 text-xs text-slate-500">{q.full ? "Kota doldu. Yeni satış için planı yükseltin." : `${q.limit - q.used} ücretsiz fatura hakkınız kaldı.`}</p>}
        </Card>
        {PLANS.map((p) => {
          const current = p.id === biz.plan;
          return (
            <Card key={p.id} className={cx("p-4", current && "border-[#1f3a5f]")} data-testid={`plan-card-${p.id}`}>
              <div className="flex items-baseline justify-between">
                <p className="text-[17px] font-bold text-slate-900">{p.name}</p>
                <p className="tnum text-[15px] font-bold text-slate-900">{p.price ? `${fmt(p.price, "USD")} / ay` : "Ücretsiz"}</p>
              </div>
              <ul className="mt-3 space-y-1.5">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-[14px] text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />{f}</li>
                ))}
              </ul>
              {current ? (
                <div className="mt-3"><Badge tone="success">Mevcut planınız</Badge></div>
              ) : (
                <Button variant={p.price ? "primary" : "outline"} className="mt-3 w-full" onClick={guard("owner", () => { setPlan(p.id); toast.success(`${p.name} planına geçildi`); })} data-testid={`plan-select-${p.id}`}>
                  {p.name} planına geç
                </Button>
              )}
            </Card>
          );
        })}
        <Note>Prototip: plan değişikliğinde ödeme alınmaz.</Note>
      </div>
    </Sheet>
  );
}
