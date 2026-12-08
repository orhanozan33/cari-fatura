import { useRef, useState } from "react";
import { FileDown, Send } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, fmtDay, round2 } from "./store";
import { downloadCsv, downloadPdf } from "./pdf";
import { Button, Card, Field, Sheet, STATUS, inputCls } from "./ui";

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const sum = (a) => round2(a.reduce((s, x) => s + x.total, 0));

export default function Accountant({ onClose }) {
  const { biz, user, updateSettings, logSend, guard } = useApp();
  const ref = useRef(null);
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [to, setTo] = useState(iso(now));
  const [email, setEmail] = useState(biz.settings.accountantEmail);
  const cur = biz.setup.currency;
  const list = biz.invoices.filter((i) => i.status !== "cancelled" && iso(new Date(i.date)) >= from && iso(new Date(i.date)) <= to);
  const paid = sum(list.filter((i) => i.status === "paid"));
  const total = sum(list);
  const tax = round2(list.reduce((s, i) => s + (i.tax || 0), 0));
  const name = `donem-raporu-${from}_${to}`;

  const pdf = guard("manager", async () => {
    await downloadPdf(ref.current, `${name}.pdf`);
    toast.success("Dönem raporu PDF indirildi");
  });
  const csv = guard("manager", () => {
    downloadCsv([["Fatura no", "Tarih", "Müşteri", "Tür", "Durum", "Ara toplam", "Vergi", "Toplam", "Para birimi"], ...list.map((i) => [i.no, new Date(i.date).toLocaleDateString("tr-TR"), i.customerName, i.carili ? "Carili" : "Carisiz", STATUS[i.status].label, (i.subtotal ?? i.total).toFixed(2), (i.tax || 0).toFixed(2), i.total.toFixed(2), i.currency])], `${name}.csv`);
    toast.success("CSV indirildi");
  });
  const send = guard("manager", () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Muhasebecinin e-posta adresini yazın.");
    updateSettings((s) => { s.accountantEmail = email; });
    logSend("Muhasebeciye toplu gönderim", `${list.length} fatura + dönem raporu → ${email}`);
    toast.success(`${list.length} fatura ${email} adresine gönderildi (simülasyon)`);
  });
  const stat = (label, value, testId) => (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="tnum text-[15px] font-bold text-slate-900" data-testid={testId}>{value}</p>
    </div>
  );

  return (
    <Sheet title="Muhasebeci dönem raporu" onClose={onClose} testId="accountant-sheet">
      <div className="space-y-4 px-5 py-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Başlangıç" id="accountant-from">
            <input id="accountant-from" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className={inputCls} data-testid="accountant-from-input" />
          </Field>
          <Field label="Bitiş" id="accountant-to">
            <input id="accountant-to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className={inputCls} data-testid="accountant-to-input" />
          </Field>
        </div>
        <div ref={ref} className="rounded-2xl bg-white" data-testid="accountant-report">
          <Card className="p-4">
            <p className="text-[15px] font-bold text-slate-900">{user.business} · Dönem raporu</p>
            <p className="text-xs text-slate-500">{fmtDay(from)} – {fmtDay(to)}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
              {stat("Fatura adedi", list.length, "accountant-count")}
              {stat("Toplam ciro", fmt(total, cur), "accountant-total")}
              {stat("Tahsil edilen", fmt(paid, cur))}
              {stat("Açık alacak", fmt(total - paid, cur))}
              {stat("Toplam vergi", fmt(tax, cur))}
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {list.map((i) => (
                <div key={i.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                  <span className="min-w-0">
                    <span className="font-semibold text-slate-900">{i.no}</span> <span className="text-slate-500">· {i.customerName}</span>
                    <span className="block text-xs text-slate-400">{fmtDay(i.date)} · {STATUS[i.status].label}</span>
                  </span>
                  <span className="tnum shrink-0 font-semibold text-slate-900">{fmt(i.total, i.currency)}</span>
                </div>
              ))}
              {!list.length && <p className="py-4 text-center text-sm text-slate-500">Bu tarih aralığında fatura yok.</p>}
            </div>
          </Card>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="px-2" onClick={pdf} data-testid="accountant-pdf-button"><FileDown className="h-4 w-4" /> PDF</Button>
          <Button variant="outline" className="px-2" onClick={csv} data-testid="accountant-csv-button"><FileDown className="h-4 w-4" /> CSV</Button>
        </div>
        <Card className="space-y-3 p-4">
          <Field label="Muhasebeci e-postası" id="accountant-email">
            <input id="accountant-email" type="email" value={email} placeholder="muhasebe@ornek.com" onChange={(e) => setEmail(e.target.value)} className={inputCls} data-testid="accountant-email-input" />
          </Field>
          <Button className="w-full" disabled={!list.length} onClick={send} data-testid="accountant-send-button">
            <Send className="h-4 w-4" /> {list.length} faturayı toplu gönder
          </Button>
        </Card>
      </div>
    </Sheet>
  );
}
