import { Hash, Mail, MapPin, Phone } from "lucide-react";
import { useApp, COUNTRIES } from "./store";

export const COLORS = [["#1f3a5f", "Lacivert"], ["#166534", "Yeşil"], ["#7f1d1d", "Bordo"], ["#111827", "Siyah"], ["#0f766e", "Turkuaz"], ["#9a3412", "Kiremit"]];
export const LAYOUTS = [["band", "Klasik", "Renkli başlık bandı"], ["minimal", "Sade", "Beyaz zemin, renkli çizgi"], ["split", "İki sütun", "Solda şirket, sağda iletişim"]];

export default function InvoiceHeader({ style }) {
  const { biz, user } = useApp();
  const { color, layout } = style || biz.settings.invoiceStyle;
  const country = COUNTRIES.find((c) => c.code === biz.setup.country);
  const b = biz.settings.business;
  const logo = biz.settings.logo;
  const info = [[Phone, "", b.phone, "phone"], [MapPin, "", b.address, "address"], [Mail, "", b.email, "email"], [Hash, "Vergi no", b.taxNo, "taxno"]].filter((x) => x[2]);
  const band = layout === "band";
  const split = layout === "split";
  const main = band ? "#ffffff" : color;
  const soft = band ? "rgba(255,255,255,0.75)" : "#64748b";
  const text = band ? "rgba(255,255,255,0.92)" : "#334155";
  const box = band ? { background: color } : split ? { background: `${color}14`, borderBottom: `3px solid ${color}` } : { background: "#ffffff", borderTop: `8px solid ${color}`, borderBottom: "1px solid #e2e8f0" };

  const brand = (
    <div className="flex min-w-0 items-center gap-3">
      {logo && <img src={logo} alt="Logo" className="h-14 w-14 shrink-0 rounded-xl bg-white object-contain p-1" data-testid="invoice-header-logo" />}
      <div className="min-w-0">
        <p className="text-[19px] font-bold leading-tight" style={{ color: main }} data-testid="invoice-header-name">{user.business}</p>
        <p className="text-xs" style={{ color: soft }}>{biz.setup.region}, {country?.name}</p>
      </div>
    </div>
  );
  const lines = (
    <div className={split ? "space-y-1 text-right text-[11.5px]" : "space-y-1.5 text-[12.5px]"} style={{ color: text }}>
      {info.map(([Icon, label, value, key]) => (
        <p key={key} className={split ? "break-words" : "flex items-start gap-2"} data-testid={`invoice-header-${key}`}>
          {!split && <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: soft }} />}
          <span className="min-w-0 break-words">{label && <span style={{ color: soft }}>{label}: </span>}{value}</span>
        </p>
      ))}
      {!info.length && <p style={{ color: soft }} data-testid="invoice-header-empty">Telefon, adres, e-posta ve vergi numarasını Ayarlar › İşletme bilgileri'nden ekleyin.</p>}
    </div>
  );
  const title = <p className="shrink-0 text-[13px] font-bold tracking-[0.18em]" style={{ color: band ? soft : color }}>FATURA</p>;

  return (
    <div className="p-5" style={box} data-testid="invoice-header" data-layout={layout}>
      {split ? (
        <>
          {title}
          <div className="mt-2 grid grid-cols-[1fr_1fr] items-start gap-3">
            {brand}
            {lines}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            {brand}
            {title}
          </div>
          <div className="mt-4 pt-3" style={{ borderTop: `1px solid ${band ? "rgba(255,255,255,0.2)" : "#e2e8f0"}` }}>{lines}</div>
        </>
      )}
    </div>
  );
}
