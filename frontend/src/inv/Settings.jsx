import { useRef } from "react";
import { BellRing, Check, Crown, ImagePlus, KeyRound, LayoutGrid, LogOut, MessageCircle, Monitor, Percent, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { useApp, LANGUAGES, COUNTRIES, CURRENCIES, PLANS, ROLES, readImage } from "./store";
import { useT } from "./i18n";
import { Badge, Button, PageHeader, Row, Section, cx } from "./ui";

const LangRow = ({ lang, active, onSelect }) => (
  <button role="radio" aria-checked={active} onClick={onSelect} className="flex min-h-[56px] w-full items-center justify-between px-4 text-left hover:bg-slate-50" data-testid={`settings-language-${lang.code}`}>
    <span className={cx("text-[15px]", active ? "font-semibold text-slate-900" : "text-slate-700")}>{lang.name}</span>
    <span className={cx("flex h-6 w-6 items-center justify-center rounded-full border-2", active ? "border-[#1f3a5f] bg-[#1f3a5f]" : "border-slate-300")}>
      {active && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
    </span>
  </button>
);

const AssetRow = ({ k, label, hint }) => {
  const { biz, setAsset, guard } = useApp();
  const ref = useRef(null);
  const src = biz.settings[k];

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Lütfen bir görsel dosyası seçin.");
      return;
    }
    setAsset(k, await readImage(file));
    toast.success(`${label} kaydedildi`);
  };

  return (
    <div className="flex min-h-[80px] items-center gap-3 px-4 py-3" data-testid={`settings-asset-${k}`}>
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
        {src ? <img src={src} alt={label} className="h-full w-full object-contain p-1" data-testid={`settings-asset-${k}-preview`} /> : <ImagePlus className="h-5 w-5 text-slate-400" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-slate-900">{label}</p>
        <p className="text-xs text-slate-500">{src ? "Faturalarda ve PDF'de görünüyor" : hint}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <Button variant="outline" className="h-10 min-h-[44px] px-3 text-sm" onClick={guard("owner", () => ref.current.click())} data-testid={`settings-asset-${k}-upload`}>
          {src ? "Değiştir" : "Yükle"}
        </Button>
        {src && (
          <button className="min-h-[32px] px-2 text-xs font-semibold text-red-700" onClick={guard("owner", () => setAsset(k, null))} data-testid={`settings-asset-${k}-remove`}>
            Kaldır
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={onFile} data-testid={`settings-asset-${k}-input`} />
    </div>
  );
};

export default function Settings({ openSheet }) {
  const { user, biz, role, setLanguage, setPin, logout } = useApp();
  const t = useT();
  const country = COUNTRIES.find((c) => c.code === biz.setup.country);
  const currency = CURRENCIES.find((c) => c.code === biz.setup.currency);
  const hasPin = !!biz.settings.pin;
  const tax = biz.settings.tax;
  const open = (type) => () => openSheet({ type });
  const langs = [{ code: "auto", name: "Cihaz dili" }, ...LANGUAGES];

  return (
    <div className="pb-8 animate-fade-up" data-testid="settings-screen">
      <PageHeader title={t("settings")} subtitle={`${user.business} · ${user.email}`} />
      <Section title="İşletme" testId="settings-business">
        <div className="grid grid-cols-2 gap-3 p-4 text-[13px]">
          <div>
            <p className="text-slate-500">Ülke / bölge</p>
            <p className="font-semibold text-slate-900">{country?.name}, {biz.setup.region}</p>
          </div>
          <div>
            <p className="text-slate-500">Para birimi</p>
            <p className="font-semibold text-slate-900" data-testid="settings-currency">{currency?.name} ({currency?.symbol})</p>
          </div>
        </div>
        <Row icon={Percent} label="Vergi ayarları" meta={<Badge tone={tax.enabled ? "success" : "neutral"}>{tax.enabled ? `${tax.name} %${tax.rate}` : "Kapalı"}</Badge>} onClick={open("tax")} testId="settings-tax-button" />
        <Row icon={UsersRound} label="Ekip ve roller" meta={<Badge tone="primary">{ROLES[role].label}</Badge>} onClick={open("team")} testId="settings-team-button" />
        <Row icon={Crown} label="Abonelik" meta={<Badge tone="neutral">{PLANS.find((p) => p.id === biz.plan).name}</Badge>} onClick={open("plan")} testId="settings-plan-button" />
      </Section>
      <Section title="Dil" testId="settings-language">
        <div role="radiogroup">
          {langs.map((l) => (
            <LangRow key={l.code} lang={l} active={biz.setup.language === l.code} onSelect={() => { setLanguage(l.code); toast.success(`Dil: ${l.name}`); }} />
          ))}
        </div>
      </Section>
      <Section title="Fatura görünümü" testId="settings-invoice-look">
        <AssetRow k="logo" label="Logo" hint="Fatura başlığında görünür" />
        <AssetRow k="stamp" label="Kaşe" hint="Faturanın altına basılır" />
        <AssetRow k="signature" label="İmza" hint="Kaşenin yanında yer alır" />
      </Section>
      <Section title="Bildirim ve iletişim" testId="settings-communication">
        <Row icon={BellRing} label="Hatırlatmalar" sub="Stok ve ödeme" onClick={open("reminders")} testId="settings-reminders-button" />
        <Row icon={MessageCircle} label="WhatsApp şablonları" onClick={open("whatsapp")} testId="settings-whatsapp-button" />
      </Section>
      <Section title="Uygulama" testId="settings-app">
        <Row icon={Monitor} label="Masaüstü panel" sub="PWA olarak yükle" onClick={open("desktop")} testId="settings-desktop-button" />
        <Row icon={LayoutGrid} label="Tüm özellikler" onClick={open("more")} testId="settings-more-button" />
      </Section>
      <Section title="Hesap ve güvenlik" testId="settings-account">
        <Row icon={KeyRound} label={hasPin ? "PIN'i değiştir" : "PIN belirle"} meta={<Badge tone={hasPin ? "success" : "neutral"}>{hasPin ? "Açık" : "Kapalı"}</Badge>} onClick={open("pin")} testId="settings-pin-button" />
        {hasPin && <Row icon={KeyRound} label="PIN'i kaldır" onClick={() => { setPin(null); toast.success("PIN kaldırıldı"); }} testId="settings-pin-remove-button" />}
        <Row icon={LogOut} label="Çıkış yap" onClick={logout} testId="settings-logout-button" danger />
      </Section>
      <p className="px-5 text-center text-xs text-slate-400">InvoiceBank · Fatura-Cari</p>
    </div>
  );
}
