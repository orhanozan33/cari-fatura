import { useState } from "react";
import { useApp, LANGUAGES, COUNTRIES, CURRENCIES } from "./store";
import { Button, Field, Select } from "./ui";

export default function Setup() {
  const { user, saveSetup } = useApp();
  const [s, setS] = useState({ language: "tr", country: "CA", region: "Ontario", currency: "CAD" });
  const country = COUNTRIES.find((c) => c.code === s.country);

  const changeCountry = (code) => {
    const c = COUNTRIES.find((x) => x.code === code);
    setS({ ...s, country: code, region: c.regions[0], currency: c.currency });
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f8fafc]" data-testid="setup-screen">
      <div className="flex-1 overflow-y-auto px-5 pb-6 pt-10 animate-fade-up">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Son adım · Tek seferlik kurulum</p>
        <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight text-slate-900">{user.business} için ayarlar</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600">Bu bilgiler bir kez sorulur. Tüm satış ve faturalarınızda seçtiğiniz para birimi kullanılır.</p>
        <div className="mt-7 space-y-4">
          <Field label="Dil" id="setup-language">
            <Select id="setup-language" value={s.language} onChange={(v) => setS({ ...s, language: v })} options={[{ value: "auto", label: "Cihaz dili" }, ...LANGUAGES.map((l) => ({ value: l.code, label: l.name }))]} />
          </Field>
          <Field label="Ülke" id="setup-country">
            <Select id="setup-country" value={s.country} onChange={changeCountry} options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} />
          </Field>
          <Field label="Eyalet / bölge" id="setup-region">
            <Select id="setup-region" value={s.region} onChange={(v) => setS({ ...s, region: v })} options={country.regions.map((r) => ({ value: r, label: r }))} />
          </Field>
          <Field label="Para birimi" id="setup-currency">
            <Select id="setup-currency" value={s.currency} onChange={(v) => setS({ ...s, currency: v })} options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.name} (${c.symbol})` }))} />
          </Field>
        </div>
      </div>
      <div className="shrink-0 px-5 pb-6 pt-3">
        <Button className="h-[52px] w-full" onClick={() => saveSetup(s)} data-testid="setup-save-button">
          Kaydet ve başla
        </Button>
      </div>
    </div>
  );
}
