import { useEffect, useState } from "react";
import { Banknote, CheckCircle2, Copy, CreditCard, Delete, ExternalLink, Link2, Loader2, MessageCircle, Nfc } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, num, round2, METHODS } from "./store";
import { openWhatsApp } from "./pdf";
import { checkoutStatus, createCheckout } from "./api";
import { Button, Card, Chips, Field, Note, Select, Sheet, cx, inputCls } from "./ui";

const OPTIONS = [
  { id: "card", icon: CreditCard, label: "Kart", desc: "Stripe ile kart" },
  { id: "nfc", icon: Nfc, label: "Tap to Pay", desc: "Telefon POS olur" },
  { id: "link", icon: Link2, label: "Ödeme linki", desc: "Uzaktan öde" },
  { id: "cash", icon: Banknote, label: "Nakit", desc: "Elden tahsilat" },
];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "del"];

const Pad = ({ value, onChange }) => {
  const press = (k) => {
    if (k === "del") return onChange(value.slice(0, -1));
    if (k === "," && (value.includes(",") || !value)) return onChange(value || "0,");
    if (value.includes(",") && value.split(",")[1].length >= 2) return;
    if (value.replace(",", "").length >= 8) return;
    onChange(value === "0" && k !== "," ? k : value + k);
  };
  return (
    <div className="grid grid-cols-3 gap-2" data-testid="collect-pad">
      {KEYS.map((k) => (
        <button key={k} onClick={() => press(k)} aria-label={k === "del" ? "Sil" : k} data-testid={`collect-pad-${k === "," ? "comma" : k}`} className="flex h-14 items-center justify-center rounded-xl border border-slate-200 bg-white text-[22px] font-semibold text-slate-900 transition-colors hover:bg-slate-50 active:bg-[#e8eef6]">
          {k === "del" ? <Delete className="h-6 w-6" /> : k}
        </button>
      ))}
    </div>
  );
};

export default function Collect({ params, onClose }) {
  const { biz, user, recordPayment, settlePayment, guard } = useApp();
  const cur = biz.setup.currency;
  const pending = biz.invoices.filter((i) => i.status === "pending");
  const of = (cid) => pending.filter((i) => (i.customerId || "") === cid);
  const startInv = biz.invoices.find((i) => i.id === params.invoiceId);
  const startCust = params.customerId || (startInv ? startInv.customerId || "" : pending[0]?.customerId || biz.customers[0]?.id || "");

  const [mode, setMode] = useState(startInv || params.customerId || pending.length ? "cari" : "carisiz");
  const [customerId, setCustomerId] = useState(startCust);
  const [invoiceId, setInvoiceId] = useState(params.invoiceId || (params.customerId ? "" : of(startCust)[0]?.id || ""));
  const [pad, setPad] = useState("");
  const [method, setMethod] = useState("card");
  const [step, setStep] = useState("form");
  const [busy, setBusy] = useState(false);
  const [payId, setPayId] = useState(null);
  const [snap, setSnap] = useState(null);
  const [session, setSession] = useState(null);

  const cari = mode === "cari";
  const cust = cari ? biz.customers.find((c) => c.id === customerId) : null;
  const inv = cari ? biz.invoices.find((i) => i.id === invoiceId) : null;
  const balance = cust?.balance[cur] || 0;
  const amount = cari ? (inv ? inv.total : Math.max(0, balance)) : round2(num(pad));
  const payload = { amount, method, invoiceId: inv?.id || null, invoiceNo: inv?.no || null, customerId: cust?.id || null, customerName: cust?.name || inv?.customerName || "Peşin müşteri" };
  const shown = snap || payload;
  const link = session?.url || "";
  const hasWalkIn = of("").length > 0;

  const pickCustomer = (id) => {
    setCustomerId(id);
    setInvoiceId(of(id)[0]?.id || "");
  };
  const process = (ms, p = snap) => {
    setBusy(true);
    setTimeout(() => {
      recordPayment(p);
      setBusy(false);
      setStep("done");
    }, ms);
  };
  const next = guard("manager", async () => {
    setSnap(payload);
    if (method === "cash") return process(0, payload);
    if (method === "nfc") return setStep("nfc");
    const tab = method === "card" ? window.open("", "_blank") : null;
    setBusy(true);
    try {
      const r = await createCheckout({ amount, currency: cur, description: `${user.business} · ${payload.invoiceNo || payload.customerName}`, reference: payload.invoiceNo || "" });
      setPayId(recordPayment({ ...payload, sessionId: r.session_id, url: r.checkout_url }));
      setSession({ id: r.session_id, url: r.checkout_url });
      if (tab) tab.location.href = r.checkout_url;
      setStep(method);
    } catch (e) {
      tab?.close();
      toast.error(e.message);
    }
    setBusy(false);
  });
  const paid = () => {
    settlePayment(payId);
    setStep("done");
  };
  const check = async () => {
    if ((await checkoutStatus(session.id).catch(() => "pending")) === "paid") paid();
    else toast.info("Henüz ödenmedi");
  };

  useEffect(() => {
    if ((step !== "card" && step !== "link") || !session) return undefined;
    const t = setInterval(async () => {
      if ((await checkoutStatus(session.id).catch(() => "pending")) === "paid") paid();
    }, 3000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, session]);

  const footers = {
    form: <Button className="h-[52px] w-full" disabled={!(amount > 0) || busy} onClick={next} data-testid="collect-continue-button">{busy ? "Hazırlanıyor…" : `${METHODS[method]} ile tahsil et · ${fmt(amount, cur)}`}</Button>,
    card: <Button variant="outline" className="h-[52px] w-full" onClick={() => window.open(link, "_blank", "noopener")} data-testid="collect-card-reopen-button"><ExternalLink className="h-4 w-4" /> Stripe ödeme sayfasını yeniden aç</Button>,
    nfc: <Button className="h-[52px] w-full" disabled={busy} onClick={() => process(1000)} data-testid="collect-nfc-tap-button">{busy ? "Kart okunuyor…" : "Kart dokunuşunu simüle et"}</Button>,
    link: <Button className="h-[52px] w-full" onClick={check} data-testid="collect-link-check-button">Ödeme durumunu kontrol et</Button>,
    done: <Button className="h-[52px] w-full" onClick={onClose} data-testid="collect-done-button">Tamam</Button>,
  };
  return (
    <Sheet title="Ödeme al" onClose={onClose} footer={footers[step]} testId="collect-sheet">
      {step === "form" && (
        <div className="pt-5">
          <Chips testId="collect-mode" value={mode} onChange={setMode} options={[{ value: "cari", label: "Cari (müşteri + fatura)" }, { value: "carisiz", label: "Carisiz (tutar yaz)" }]} />
          <div className="space-y-4 px-5 pb-5">
            <div className="rounded-2xl bg-[#1f3a5f] p-5 text-center text-white" data-testid="collect-display">
              <p className="text-xs uppercase tracking-wider text-white/70">{cari ? (inv ? `${inv.no} · tutar otomatik` : "Cari bakiye · tutar otomatik") : "Tahsil edilecek tutar"}</p>
              <p className="tnum mt-1 text-[38px] font-bold leading-tight" data-testid="collect-amount">{cari ? fmt(amount, cur) : fmt(0, cur).replace("0,00", pad || "0")}</p>
              <p className="truncate text-sm text-white/80">{payload.customerName}</p>
            </div>
            {cari ? (
              biz.customers.length || hasWalkIn ? (
                <>
                  <Field label="Müşteri" id="collect-customer">
                    <Select id="collect-customer" value={customerId} onChange={pickCustomer} options={[...(hasWalkIn ? [{ value: "", label: "Peşin müşteri (kayıtsız)" }] : []), ...biz.customers.map((c) => ({ value: c.id, label: `${c.name} · ${fmt(c.balance[cur] || 0, cur)}` }))]} />
                  </Field>
                  <Field label="Fatura" id="collect-invoice">
                    <Select id="collect-invoice" value={invoiceId} onChange={setInvoiceId} options={[...of(customerId).map((i) => ({ value: i.id, label: `${i.no} · ${fmt(i.total, i.currency)}` })), ...(cust ? [{ value: "", label: `Tüm cari bakiye · ${fmt(balance, cur)}` }] : [])]} />
                  </Field>
                  {!(amount > 0) && <p className="text-[13px] text-slate-500" data-testid="collect-no-balance">Bu müşterinin açık faturası veya bakiyesi yok.</p>}
                </>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500" data-testid="collect-no-invoice">Kayıtlı müşteri yok. Carisiz sekmesinden tutar yazarak ödeme alın.</p>
              )
            ) : (
              <Pad value={pad} onChange={setPad} />
            )}
            <div>
              <span className="mb-1.5 block text-[13px] font-medium text-slate-600">Ödeme yöntemi</span>
              <div className="grid grid-cols-2 gap-2" role="radiogroup">
                {OPTIONS.map((o) => (
                  <button key={o.id} role="radio" aria-checked={method === o.id} onClick={() => setMethod(o.id)} data-testid={`collect-method-${o.id}`} className={cx("flex min-h-[60px] items-center gap-2.5 rounded-xl border p-3 text-left transition-colors", method === o.id ? "border-[#1f3a5f] bg-[#e8eef6]" : "border-slate-200 bg-white")}>
                    <o.icon className="h-5 w-5 shrink-0 text-[#1f3a5f]" />
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold text-slate-900">{o.label}</span>
                      <span className="block truncate text-[11px] text-slate-500">{o.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {step === "card" && (
        <div className="space-y-4 px-5 py-5" data-testid="collect-card-step">
          <div className="rounded-2xl bg-[#1f3a5f] p-5 text-white">
            <p className="text-xs uppercase tracking-wider text-white/70">Stripe ile güvenli ödeme</p>
            <p className="tnum mt-2 text-[28px] font-bold">{fmt(shown.amount, cur)}</p>
            <p className="text-sm text-white/80">{shown.customerName}{shown.invoiceNo ? ` · ${shown.invoiceNo}` : ""}</p>
          </div>
          <div className="flex flex-col items-center py-6 text-center" data-testid="collect-card-waiting">
            <Loader2 className="h-10 w-10 animate-spin text-[#1f3a5f]" />
            <p className="mt-4 text-[15px] font-semibold text-slate-900">Stripe ödeme sayfası yeni sekmede açıldı</p>
            <p className="mt-1 text-sm text-slate-500">Kart bilgileri Stripe'ın güvenli sayfasına girilir. Ödeme tamamlanınca bu ekran kendiliğinden güncellenir.</p>
          </div>
          <Note>Stripe test modu: 4242 4242 4242 4242 kartı, ileri bir tarih ve herhangi bir CVC ile deneyin.</Note>
        </div>
      )}
      {step === "nfc" && (
        <div className="flex flex-col items-center px-5 py-10 text-center" data-testid="collect-nfc-step">
          <span className="relative flex h-32 w-32 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#1f3a5f]/15" />
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[#1f3a5f] text-white"><Nfc className="h-11 w-11" /></span>
          </span>
          <p className="tnum mt-6 text-[30px] font-bold text-slate-900">{fmt(shown.amount, cur)}</p>
          <p className="mt-2 text-[15px] font-semibold text-slate-800">Kartı veya telefonu cihazın arkasına yaklaştırın</p>
          <p className="mt-1 text-sm text-slate-500">Temassız kart, Apple Pay ve Google Pay kabul edilir.</p>
          <div className="mt-6 w-full"><Note>Prototip: NFC okuma simüle edilir.</Note></div>
        </div>
      )}
      {step === "link" && (
        <div className="space-y-4 px-5 py-5" data-testid="collect-link-step">
          <Card className="p-4">
            <p className="text-[13px] font-medium text-slate-500">Stripe ödeme linki · {fmt(shown.amount, cur)}</p>
            <p className="mt-1 line-clamp-3 break-all text-[13px] font-semibold text-[#1f3a5f]" data-testid="collect-link-url">{link}</p>
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="px-2" onClick={() => { navigator.clipboard?.writeText(link); toast.success("Link kopyalandı"); }} data-testid="collect-link-copy-button"><Copy className="h-4 w-4" /> Kopyala</Button>
            <Button variant="outline" className="px-2" onClick={() => openWhatsApp(cust?.phone, `${fmt(shown.amount, cur)} tutarındaki ödemenizi bu linkten yapabilirsiniz: ${link}`)} data-testid="collect-link-whatsapp-button"><MessageCircle className="h-4 w-4" /> WhatsApp</Button>
          </div>
          <Note>Gerçek Stripe ödeme linki (test modu). Link "Bekliyor" olarak kaydedildi; müşteri ödediğinde fatura ve cari otomatik kapanır.</Note>
        </div>
      )}
      {step === "done" && (
        <div className="flex flex-col items-center px-5 py-12 text-center" data-testid="collect-done-step">
          <CheckCircle2 className="h-16 w-16 text-[#166534]" />
          <p className="mt-4 text-[20px] font-bold text-slate-900">Ödeme alındı</p>
          <p className="tnum mt-1 text-[28px] font-bold text-slate-900" data-testid="collect-done-amount">{fmt(shown.amount, cur)}</p>
          <p className="mt-1 text-sm text-slate-500">{METHODS[method]} · {shown.customerName}{shown.invoiceNo ? ` · ${shown.invoiceNo}` : ""}</p>
        </div>
      )}
    </Sheet>
  );
}
