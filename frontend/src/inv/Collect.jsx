import { useState } from "react";
import { Banknote, CheckCircle2, Copy, CreditCard, Link2, MessageCircle, Nfc } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, num, round2, METHODS } from "./store";
import { openWhatsApp } from "./pdf";
import { Button, Card, Chips, Field, Note, Select, Sheet, cx, inputCls } from "./ui";

const OPTIONS = [
  { id: "card", icon: CreditCard, label: "Kart", desc: "Stripe ile kart bilgisi" },
  { id: "nfc", icon: Nfc, label: "Tap to Pay", desc: "Telefon POS olur (NFC)" },
  { id: "link", icon: Link2, label: "Ödeme linki", desc: "Uzaktan öde" },
  { id: "cash", icon: Banknote, label: "Nakit", desc: "Elden tahsilat" },
];

export default function Collect({ params, onClose }) {
  const { biz, recordPayment, settlePayment, guard } = useApp();
  const cur = biz.setup.currency;
  const pending = biz.invoices.filter((i) => i.status === "pending");
  const [mode, setMode] = useState(params.invoiceId || (!params.customerId && pending.length) ? "invoice" : "direct");
  const [invoiceId, setInvoiceId] = useState(params.invoiceId || pending[0]?.id || "");
  const [customerId, setCustomerId] = useState(params.customerId || "");
  const startBal = biz.customers.find((c) => c.id === params.customerId)?.balance[cur] || 0;
  const [amountStr, setAmountStr] = useState(startBal > 0 ? String(startBal).replace(".", ",") : "");
  const [method, setMethod] = useState("card");
  const [step, setStep] = useState("form");
  const [busy, setBusy] = useState(false);
  const [payId, setPayId] = useState(null);
  const [card, setCard] = useState({ number: "", exp: "", cvc: "" });

  const inv = biz.invoices.find((i) => i.id === invoiceId);
  const byInvoice = mode === "invoice" && inv;
  const cust = biz.customers.find((c) => c.id === (byInvoice ? inv.customerId : customerId));
  const amount = byInvoice ? inv.total : round2(num(amountStr));
  const payload = { amount, method, invoiceId: byInvoice ? inv.id : null, invoiceNo: byInvoice ? inv.no : null, customerId: cust?.id || null, customerName: cust?.name || (byInvoice ? inv.customerName : "Peşin müşteri") };
  const link = payId ? `https://pay.invoicebank.app/p/${payId.slice(-8)}` : "";

  const process = (ms) => {
    setBusy(true);
    setTimeout(() => {
      recordPayment(payload);
      setBusy(false);
      setStep("done");
    }, ms);
  };
  const next = guard("manager", () => {
    if (method === "cash") process(0);
    else if (method === "link") {
      setPayId(recordPayment(payload));
      setStep("link");
    } else setStep(method);
  });
  const cardOk = card.number.replace(/\D/g, "").length >= 15 && /^\d{2}\s?\/\s?\d{2}$/.test(card.exp) && card.cvc.length >= 3;

  const footers = {
    form: <Button className="h-[52px] w-full" disabled={!(amount > 0)} onClick={next} data-testid="collect-continue-button">Devam · {fmt(amount, cur)}</Button>,
    card: <Button className="h-[52px] w-full" disabled={!cardOk || busy} onClick={() => process(1200)} data-testid="collect-card-pay-button">{busy ? "İşleniyor…" : `${fmt(amount, cur)} öde`}</Button>,
    nfc: <Button className="h-[52px] w-full" disabled={busy} onClick={() => process(1000)} data-testid="collect-nfc-tap-button">{busy ? "Kart okunuyor…" : "Kart dokunuşunu simüle et"}</Button>,
    link: <Button className="h-[52px] w-full" onClick={() => { settlePayment(payId); setStep("done"); }} data-testid="collect-link-paid-button">Müşteri ödedi (simüle et)</Button>,
    done: <Button className="h-[52px] w-full" onClick={onClose} data-testid="collect-done-button">Tamam</Button>,
  };
  const cardInput = (k, label, ph, cls) => (
    <Field label={label} id={`collect-card-${k}`}>
      <input id={`collect-card-${k}`} data-testid={`collect-card-${k}-input`} inputMode="numeric" value={card[k]} placeholder={ph} onChange={(e) => setCard({ ...card, [k]: e.target.value })} className={cx(inputCls, "tnum", cls)} />
    </Field>
  );

  return (
    <Sheet title="Ödeme al" onClose={onClose} footer={footers[step]} testId="collect-sheet">
      {step === "form" && (
        <div className="pt-5">
          <Chips testId="collect-mode" value={mode} onChange={setMode} options={[{ value: "invoice", label: "Fatura seçerek" }, { value: "direct", label: "Doğrudan tutar" }]} />
          <div className="space-y-4 px-5 pb-5">
            {mode === "invoice" ? (
              pending.length ? (
                <Field label="Bekleyen fatura" id="collect-invoice">
                  <Select id="collect-invoice" value={invoiceId} onChange={setInvoiceId} options={pending.map((i) => ({ value: i.id, label: `${i.no} · ${i.customerName} · ${fmt(i.total, i.currency)}` }))} />
                </Field>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500" data-testid="collect-no-invoice">Bekleyen fatura yok. Doğrudan tutar girerek ödeme alabilirsiniz.</p>
              )
            ) : (
              <>
                <Field label="Müşteri (isteğe bağlı)" id="collect-customer">
                  <Select id="collect-customer" value={customerId} onChange={setCustomerId} options={[{ value: "", label: "Cariye işlemeden al" }, ...biz.customers.map((c) => ({ value: c.id, label: `${c.name} · ${fmt(c.balance[cur] || 0, cur)}` }))]} />
                </Field>
                <Field label={`Tutar (${cur})`} id="collect-amount">
                  <input id="collect-amount" data-testid="collect-amount-input" inputMode="decimal" value={amountStr} placeholder="0,00" onChange={(e) => setAmountStr(e.target.value)} className={cx(inputCls, "tnum h-14 text-[22px] font-bold")} />
                </Field>
              </>
            )}
            <div>
              <span className="mb-1.5 block text-[13px] font-medium text-slate-600">Ödeme yöntemi</span>
              <div className="grid grid-cols-2 gap-2" role="radiogroup">
                {OPTIONS.map((o) => (
                  <button key={o.id} role="radio" aria-checked={method === o.id} onClick={() => setMethod(o.id)} data-testid={`collect-method-${o.id}`} className={cx("min-h-[84px] rounded-xl border p-3 text-left transition-colors", method === o.id ? "border-[#1f3a5f] bg-[#e8eef6]" : "border-slate-200 bg-white")}>
                    <o.icon className="h-5 w-5 text-[#1f3a5f]" />
                    <span className="mt-1.5 block text-[15px] font-semibold text-slate-900">{o.label}</span>
                    <span className="block text-xs text-slate-500">{o.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {step === "card" && (
        <div className="space-y-4 px-5 py-5" data-testid="collect-card-step">
          <Card className="bg-[#1f3a5f] p-5 text-white">
            <p className="text-xs uppercase tracking-wider text-white/70">Stripe ile güvenli ödeme</p>
            <p className="tnum mt-2 text-[28px] font-bold">{fmt(amount, cur)}</p>
            <p className="text-sm text-white/80">{payload.customerName}{payload.invoiceNo ? ` · ${payload.invoiceNo}` : ""}</p>
          </Card>
          {cardInput("number", "Kart numarası", "4242 4242 4242 4242")}
          <div className="grid grid-cols-2 gap-3">
            {cardInput("exp", "Son kullanma", "AA/YY")}
            {cardInput("cvc", "CVC", "123")}
          </div>
          <Note>Prototip: gerçek kart çekimi yapılmaz. Test kartı 4242 4242 4242 4242, herhangi bir tarih ve CVC ile deneyin.</Note>
        </div>
      )}
      {step === "nfc" && (
        <div className="flex flex-col items-center px-5 py-10 text-center" data-testid="collect-nfc-step">
          <span className="relative flex h-32 w-32 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#1f3a5f]/15" />
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[#1f3a5f] text-white"><Nfc className="h-11 w-11" /></span>
          </span>
          <p className="tnum mt-6 text-[30px] font-bold text-slate-900">{fmt(amount, cur)}</p>
          <p className="mt-2 text-[15px] font-semibold text-slate-800">Kartı veya telefonu cihazın arkasına yaklaştırın</p>
          <p className="mt-1 text-sm text-slate-500">Temassız kart, Apple Pay ve Google Pay kabul edilir.</p>
          <div className="mt-6 w-full"><Note>Prototip: NFC okuma simüle edilir.</Note></div>
        </div>
      )}
      {step === "link" && (
        <div className="space-y-4 px-5 py-5" data-testid="collect-link-step">
          <Card className="p-4">
            <p className="text-[13px] font-medium text-slate-500">Ödeme linki · {fmt(amount, cur)}</p>
            <p className="mt-1 break-all text-[15px] font-semibold text-[#1f3a5f]" data-testid="collect-link-url">{link}</p>
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="px-2" onClick={() => { navigator.clipboard?.writeText(link); toast.success("Link kopyalandı"); }} data-testid="collect-link-copy-button"><Copy className="h-4 w-4" /> Kopyala</Button>
            <Button variant="outline" className="px-2" onClick={() => openWhatsApp(cust?.phone, `${fmt(amount, cur)} tutarındaki ödemenizi bu linkten yapabilirsiniz: ${link}`)} data-testid="collect-link-whatsapp-button"><MessageCircle className="h-4 w-4" /> WhatsApp</Button>
          </div>
          <Note>Link "Bekliyor" olarak kaydedildi. Müşteri ödediğinde fatura ve cari otomatik kapanır; prototipte bunu aşağıdaki düğmeyle simüle edin.</Note>
        </div>
      )}
      {step === "done" && (
        <div className="flex flex-col items-center px-5 py-12 text-center" data-testid="collect-done-step">
          <CheckCircle2 className="h-16 w-16 text-[#166534]" />
          <p className="mt-4 text-[20px] font-bold text-slate-900">Ödeme alındı</p>
          <p className="tnum mt-1 text-[28px] font-bold text-slate-900" data-testid="collect-done-amount">{fmt(amount, cur)}</p>
          <p className="mt-1 text-sm text-slate-500">{METHODS[method]} · {payload.customerName}{payload.invoiceNo ? ` · ${payload.invoiceNo}` : ""}</p>
        </div>
      )}
    </Sheet>
  );
}
