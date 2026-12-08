import { useRef, useState } from "react";
import { FileDown, Lock } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, fmtDate, fmtDay, num, round2, dayKey, METHODS } from "./store";
import { downloadPdf } from "./pdf";
import { Badge, Button, Card, Field, Sheet, inputCls } from "./ui";

const sum = (a, f = (x) => x.amount) => round2(a.reduce((s, x) => s + f(x), 0));

export default function CashClose({ onClose }) {
  const { biz, user, closeDay, guard } = useApp();
  const ref = useRef(null);
  const [day, setDay] = useState(dayKey(new Date()));
  const [counted, setCounted] = useState("");
  const cur = biz.setup.currency;
  const pays = biz.payments.filter((p) => dayKey(p.date) === day);
  const done = pays.filter((p) => p.status === "succeeded");
  const by = (m) => sum(done.filter((p) => p.method === m));
  const rows = ["cash", "card", "nfc", "link"].map((m) => [m, by(m), done.filter((p) => p.method === m).length]);
  const refunds = by("refund");
  const collected = sum(done);
  const waiting = pays.filter((p) => p.status === "pending");
  const sales = biz.sales.filter((s) => s.status === "active" && dayKey(s.date) === day);
  const carili = sum(sales.filter((s) => s.type === "carili"), (s) => s.total);
  const cash = rows[0][1];
  const diff = counted === "" ? null : round2(num(counted) - cash);
  const closing = biz.closings.find((c) => c.day === day);

  const close = guard("manager", () => {
    closeDay({ day, collected, cash, counted: counted === "" ? null : round2(num(counted)), diff, closedAt: new Date().toISOString(), by: user.name });
    toast.success("Kasa kapatıldı");
  });
  const pdf = async () => {
    await downloadPdf(ref.current, `kasa-ozeti-${day}.pdf`);
    toast.success("Kasa özeti PDF indirildi");
  };
  const line = (label, value, meta, testId, bold) => (
    <div className="flex min-h-[52px] items-center justify-between gap-3 px-4 py-2" data-testid={testId}>
      <span>
        <span className={bold ? "block text-[15px] font-bold text-slate-900" : "block text-[15px] font-medium text-slate-800"}>{label}</span>
        {meta && <span className="block text-xs text-slate-500">{meta}</span>}
      </span>
      <span className={bold ? "tnum text-[20px] font-bold text-slate-900" : "tnum text-[15px] font-semibold text-slate-900"}>{value}</span>
    </div>
  );

  const footer = (
    <Button className="h-[52px] w-full" onClick={close} data-testid="cash-close-button">
      <Lock className="h-5 w-5" /> {closing ? "Kapanışı güncelle" : "Kasayı kapat"}
    </Button>
  );

  return (
    <Sheet title="Günlük kasa özeti" onClose={onClose} footer={footer} testId="cash-close-sheet">
      <div className="space-y-4 px-5 py-5">
        <Field label="Gün" id="cash-close-day">
          <input id="cash-close-day" type="date" value={day} max={dayKey(new Date())} onChange={(e) => e.target.value && setDay(e.target.value)} className={inputCls} data-testid="cash-close-day-input" />
        </Field>
        <div ref={ref} className="space-y-4 bg-[#f8fafc]" data-testid="cash-close-report">
          <div className="rounded-2xl bg-[#1f3a5f] p-5 text-white">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-white/70">{user.business} · {fmtDay(day)}</p>
              <Badge tone={closing ? "success" : "warning"} data-testid="cash-close-status">{closing ? "Kapatıldı" : "Açık"}</Badge>
            </div>
            <p className="mt-2 text-sm text-white/80">Toplam tahsilat</p>
            <p className="tnum text-[34px] font-bold leading-tight" data-testid="cash-close-collected">{fmt(collected, cur)}</p>
          </div>
          <Card className="divide-y divide-slate-100" data-testid="cash-close-methods">
            {rows.map(([m, v, n]) => line(METHODS[m], fmt(v, cur), `${n} işlem`, `cash-close-${m}`))}
            {refunds !== 0 && line("İadeler", fmt(refunds, cur), null, "cash-close-refund")}
            {line("Toplam tahsilat", fmt(collected, cur), null, "cash-close-total", true)}
          </Card>
          <Card className="divide-y divide-slate-100">
            {line("Günün satışları", fmt(sum(sales, (s) => s.total), cur), `${sales.length} satış`, "cash-close-sales")}
            {line("Cariye yazılan (veresiye)", fmt(carili, cur), "Henüz tahsil edilmedi", "cash-close-carili")}
            {line("Bekleyen ödeme linkleri", fmt(sum(waiting), cur), `${waiting.length} link`, "cash-close-waiting")}
          </Card>
          {closing && (
            <p className="text-[13px] text-slate-600" data-testid="cash-close-closed-note">
              {closing.by} · {fmtDate(closing.closedAt)}{closing.diff != null ? ` · Sayılan nakit ${fmt(closing.counted, cur)} (fark ${fmt(closing.diff, cur)})` : ""}
            </p>
          )}
        </div>
        <Card className="space-y-2 p-4">
          <Field label={`Kasada sayılan nakit (${cur})`} id="cash-close-counted">
            <input id="cash-close-counted" inputMode="decimal" value={counted} placeholder="0,00" onChange={(e) => setCounted(e.target.value)} className={inputCls} data-testid="cash-close-counted-input" />
          </Field>
          {diff != null && (
            <div className="flex items-center justify-between text-[14px]" data-testid="cash-close-diff">
              <span className="text-slate-600">Beklenen nakit {fmt(cash, cur)}</span>
              <Badge tone={diff === 0 ? "success" : "warning"}>{diff === 0 ? "Kasa tam" : diff > 0 ? `Fazla ${fmt(diff, cur)}` : `Eksik ${fmt(-diff, cur)}`}</Badge>
            </div>
          )}
        </Card>
        <Button variant="outline" className="w-full" onClick={pdf} data-testid="cash-close-pdf-button">
          <FileDown className="h-4 w-4" /> PDF indir
        </Button>
      </div>
    </Sheet>
  );
}
