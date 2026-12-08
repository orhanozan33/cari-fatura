import { useRef, useState } from "react";
import { FileText, Home as HomeIcon, Settings as SettingsIcon, ShoppingBag, Users } from "lucide-react";
import { cx } from "./ui";
import Home from "./Home";
import Sales from "./Sales";
import Invoices from "./Invoices";
import Customers from "./Customers";
import Settings from "./Settings";
import NewSale from "./NewSale";
import InvoiceDetail from "./InvoiceDetail";
import CustomerDetail from "./CustomerDetail";
import AddCustomer from "./AddCustomer";
import PinSetup from "./PinSetup";

const TABS = [
  { id: "home", label: "Ana Sayfa", icon: HomeIcon, C: Home },
  { id: "sales", label: "Satışlar", icon: ShoppingBag, C: Sales },
  { id: "invoices", label: "Faturalar", icon: FileText, C: Invoices },
  { id: "customers", label: "Müşteriler", icon: Users, C: Customers },
  { id: "settings", label: "Ayarlar", icon: SettingsIcon, C: Settings },
];

const SHEETS = { newSale: NewSale, invoice: InvoiceDetail, customer: CustomerDetail, addCustomer: AddCustomer, pin: PinSetup };

const BottomNav = ({ tab, onTab }) => (
  <nav className="absolute inset-x-0 bottom-0 z-30 grid h-[76px] grid-cols-5 border-t border-slate-200 bg-white px-1 pb-2 shadow-[0_-1px_3px_rgba(0,0,0,0.04)]" data-testid="bottom-nav">
    {TABS.map((t) => {
      const active = tab === t.id;
      return (
        <button key={t.id} onClick={() => onTab(t.id)} aria-current={active ? "page" : undefined} data-testid={`nav-${t.id}`} className="flex min-h-[56px] flex-col items-center justify-center gap-1">
          <span className={cx("flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200", active ? "bg-[#e8eef6] text-[#1f3a5f]" : "text-slate-500")}>
            <t.icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 2} />
          </span>
          <span className={cx("text-[11px] leading-none", active ? "font-bold text-[#1f3a5f]" : "font-medium text-slate-500")}>{t.label}</span>
        </button>
      );
    })}
  </nav>
);

export default function Shell() {
  const [tab, setTab] = useState("home");
  const [sheet, setSheet] = useState(null);
  const mainRef = useRef(null);
  const Active = TABS.find((t) => t.id === tab).C;
  const Sheet = sheet && SHEETS[sheet.type];

  const goTab = (id) => {
    setTab(id);
    mainRef.current?.scrollTo(0, 0);
  };
  const openSheet = (s) => setSheet(s);
  const closeSheet = () => setSheet(sheet?.back || null);
  const newSale = () => setSheet({ type: "newSale" });

  return (
    <div className="absolute inset-0" data-testid="app-shell">
      <main ref={mainRef} className="absolute inset-x-0 bottom-[76px] top-0 overflow-y-auto">
        <Active key={tab} onNewSale={newSale} openSheet={openSheet} />
      </main>
      <BottomNav tab={tab} onTab={goTab} />
      {Sheet && (
        <Sheet
          key={`${sheet.type}-${sheet.id || ""}`}
          id={sheet.id}
          onClose={closeSheet}
          openSheet={openSheet}
          onDone={() => {
            setSheet(null);
            goTab("sales");
          }}
        />
      )}
    </div>
  );
}
