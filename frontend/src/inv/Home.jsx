import { Plus, TrendingUp, Wallet, PackageCheck, PackageX } from "lucide-react";
import { useApp, fmt, getStats } from "./store";
import { Badge, Button, Card } from "./ui";

const Stat = ({ icon: Icon, label, value, meta, badge, testId, wide }) => (
  <Card className={wide ? "col-span-2 p-4" : "p-4"} data-testid={testId}>
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
        <Icon className="h-4 w-4 text-[#1f3a5f]" />
        {label}
      </span>
    </div>
    <p className="tnum mt-3 text-[24px] font-bold leading-none text-slate-900" data-testid={`${testId}-value`}>
      {value}
    </p>
    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
      <span>{meta}</span>
      {badge}
    </div>
  </Card>
);

export default function Home({ onNewSale }) {
  const { user, biz } = useApp();
  const s = getStats(biz);
  const cur = biz.setup.currency;
  const first = user.name.split(" ")[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";

  return (
    <div className="px-5 pb-8 pt-7 animate-fade-up" data-testid="home-screen">
      <div className="flex items-center gap-3">
        {biz.settings.logo && <img src={biz.settings.logo} alt="Logo" className="h-11 w-11 rounded-xl border border-slate-200 bg-white object-contain p-1" />}
        <div className="min-w-0">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-slate-500" data-testid="home-business-name">
            {user.business}
          </p>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-slate-900">
            {greet}, {first}
          </h1>
        </div>
      </div>
      <p className="mt-2 text-[15px] text-slate-600">Bugünkü işlerinize tek ekrandan göz atın.</p>

      <Button className="mt-6 h-14 w-full text-base" onClick={onNewSale} data-testid="home-new-sale-button">
        <Plus className="h-5 w-5" /> Yeni satış
      </Button>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Stat icon={TrendingUp} label="Bugünkü satış" value={fmt(s.todayTotal, cur)} meta={`${s.todayCount} satış`} testId="home-stat-today" wide />
        <Stat icon={Wallet} label="Açık alacak" value={fmt(s.receivable, cur)} meta={`${s.debtorCount} müşteride`} testId="home-stat-receivable" />
        <Stat
          icon={s.lowStock ? PackageX : PackageCheck}
          label="Düşük stok"
          value={s.lowStock}
          meta="ürün"
          testId="home-stat-lowstock"
          badge={<Badge tone={s.lowStock ? "warning" : "success"}>{s.lowStock ? "Kontrol et" : "Yeterli"}</Badge>}
        />
      </div>
    </div>
  );
}
