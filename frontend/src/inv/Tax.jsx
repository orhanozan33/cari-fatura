import { useState } from "react";
import { toast } from "sonner";
import { useApp, fmt, num, round2, suggestTax, COUNTRIES } from "./store";
import { Button, Card, Field, Sheet, Toggle, inputCls } from "./ui";

export default function Tax({ onClose }) {
  const { biz, updateSettings, guard } = useApp();
  const [t, setT] = useState({ ...biz.settings.tax, rate: String(biz.settings.tax.rate).replace(".", ",") });
  const sug = suggestTax(biz.setup);
  const country = COUNTRIES.find((c) => c.code === biz.setup.country);
  const rate = num(t.rate);
  const cur = biz.setup.currency;

  const save = guard("owner", () => {
    updateSettings((s) => { s.tax = { enabled: t.enabled, name: t.name.trim() || "Vergi", rate }; });
    toast.success("Vergi ayarları kaydedildi");
    onClose();
  });

  return (
    <Sheet
      title="Vergi ayarları"
      onClose={onClose}
      testId="tax-sheet"
      footer={<Button className="h-[52px] w-full" onClick={save} data-testid="tax-save-button">Kaydet</Button>}
    >
      <div className="space-y-4 px-5 py-5">
        <Card className="p-4" data-testid="tax-suggestion">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Otomatik öneri</p>
          <p className="mt-1 text-[15px] text-slate-700">{biz.setup.region}, {country?.name} için</p>
          <p className="tnum mt-1 text-[22px] font-bold text-slate-900" data-testid="tax-suggestion-value">{sug.name} · %{String(sug.rate).replace(".", ",")}</p>
          <Button variant="outline" className="mt-3 w-full" onClick={() => setT({ enabled: true, name: sug.name, rate: String(sug.rate).replace(".", ",") })} data-testid="tax-apply-suggestion-button">
            Öneriyi uygula
          </Button>
          <p className="mt-2 text-xs text-slate-500">Oranlar bilgilendirme amaçlıdır; mali müşavirinizle doğrulayın.</p>
        </Card>
        <Card className="flex min-h-[64px] items-center gap-3 px-4">
          <span className="flex-1 text-[15px] font-medium text-slate-800">Satışlara vergi ekle</span>
          <Toggle checked={t.enabled} onChange={(v) => setT({ ...t, enabled: v })} testId="tax-enabled-toggle" label="Vergi" />
        </Card>
        <Field label="Vergi adı" id="tax-name">
          <input id="tax-name" value={t.name} placeholder="Örn. KDV" onChange={(e) => setT({ ...t, name: e.target.value })} className={inputCls} data-testid="tax-name-input" />
        </Field>
        <Field label="Oran (%)" id="tax-rate">
          <input id="tax-rate" inputMode="decimal" value={t.rate} onChange={(e) => setT({ ...t, rate: e.target.value })} className={inputCls} data-testid="tax-rate-input" />
        </Field>
        <p className="text-[13px] text-slate-600" data-testid="tax-example">
          Örnek: {fmt(100, cur)} satış → {t.enabled ? `${fmt(round2(rate), cur)} vergi, toplam ${fmt(round2(100 + rate), cur)}` : "vergi eklenmez"}.
        </p>
      </div>
    </Sheet>
  );
}
