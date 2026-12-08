import { BarChart3, Bell, CreditCard, LayoutGrid, Package, Plus, TrendingUp, Wallet, PackageCheck, PackageX } from "lucide-react";
import { useApp, fmt, getStats } from "./store";
import { useT } from "./i18n";
import { Badge, Button, Card } from "./ui";

const Stat = ({ icon: Icon, label, value, meta, badge, testId, wide }) => (
  <Card className={wide ? "col-span-2 p-4" : "p-4"} data-testid={testId}>
    <span className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
      <Icon className="h-4 w-4 text-[#1f3a5f]" />
      {label}
    </span>
    <p className="tnum mt-3 text-[24px] font-bold leading-none text-slate-900" data-testid={`${testId}-value`}>
      {value}
    </p>
    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
      <span>{meta}</span>
      {badge}
    </div>
  </Card>
);

const SHORTCUTS = [
  { id: "products", icon: Package, sheet: "products" },
  { id: "reports", icon: BarChart3, sheet: "reports" },
  { id: "all", icon: LayoutGrid, sheet: "more" },
];

export default function Home({ onNewSale, openSheet }) {
  const { user, biz } = useApp();
  const t = useT();
  const s = getStats(biz);
  const cur = biz.setup.currency;
  const first = user.name.split(" ")[0];
  const hour = new Date().getHours();
  const greet = t(hour < 12 ? "gm" : hour < 18 ? "gd" : "ge");
  const unread = biz.notifications.filter((n) => !n.read).length;

  return (
    <div className="px-5 pb-8 pt-7 animate-fade-up" data-testid="home-screen">
      <div className="flex items-center gap-3">
        {biz.settings.logo && <img src={biz.settings.logo} alt="Logo" className="h-11 w-11 rounded-xl border border-slate-200 bg-white object-contain p-1" />}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-slate-500" data-testid="home-business-name">
            {user.business}
          </p>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-slate-900">
            {greet}, {first}
          </h1>
        </div>
        <button onClick={() => openSheet({ type: "notifications" })} aria-label="Bildirimler" data-testid="home-notifications-button" className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-[#1f3a5f] transition-colors hover:bg-slate-50">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1f3a5f] px-1 text-[11px] font-bold text-white" data-testid="home-notifications-count">
              {unread}
            </span>
          )}
        </button>
      </div>
      <p className="mt-2 text-[15px] text-slate-600">{t("sub")}</p>

      <Button className="mt-6 h-14 w-full text-base" onClick={onNewSale} data-testid="home-new-sale-button">
        <Plus className="h-5 w-5" /> {t("newSale")}
      </Button>
      <Button variant="outline" className="mt-3 h-[52px] w-full" onClick={() => openSheet({ type: "collect" })} data-testid="home-collect-button">
        <CreditCard className="h-5 w-5" /> {t("collect")}
      </Button>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Stat icon={TrendingUp} label={t("today")} value={fmt(s.todayTotal, cur)} meta={`${s.todayCount} satış`} testId="home-stat-today" wide />
        <Stat icon={Wallet} label={t("receivable")} value={fmt(s.receivable, cur)} meta={`${s.debtorCount} müşteride`} testId="home-stat-receivable" />
        <Stat
          icon={s.lowStock ? PackageX : PackageCheck}
          label={t("lowStock")}
          value={s.lowStock}
          meta="ürün"
          testId="home-stat-lowstock"
          badge={<Badge tone={s.lowStock ? "warning" : "success"}>{s.lowStock ? "Kontrol et" : "Yeterli"}</Badge>}
        />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2" data-testid="home-shortcuts">
        {SHORTCUTS.map((x) => (
          <button key={x.id} onClick={() => openSheet({ type: x.sheet })} data-testid={`home-shortcut-${x.id}`} className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-1 text-[#1f3a5f] transition-colors hover:border-slate-300 hover:bg-slate-50">
            <x.icon className="h-5 w-5" />
            <span className="text-center text-[12px] font-semibold leading-tight text-slate-700">{t(x.id)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
