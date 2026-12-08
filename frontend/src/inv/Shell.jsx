import { useEffect, useRef, useState } from "react";
import { FileText, Home as HomeIcon, Settings as SettingsIcon, ShoppingBag, Users } from "lucide-react";
import { useApp } from "./store";
import { useT } from "./i18n";
import { cx } from "./ui";
import Home from "./Home";
import Sales from "./Sales";
import Invoices from "./Invoices";
import Customers from "./Customers";
import Settings from "./Settings";
import NewSale from "./NewSale";
import SaleDetail from "./SaleDetail";
import InvoiceDetail from "./InvoiceDetail";
import CustomerDetail from "./CustomerDetail";
import AddCustomer from "./AddCustomer";
import PinSetup from "./PinSetup";
import More from "./More";
import Products, { ProductForm } from "./Products";
import BulkAdd from "./BulkAdd";
import Ocr from "./Ocr";
import Collect from "./Collect";
import Payments from "./Payments";
import Recurring from "./Recurring";
import Reports from "./Reports";
import Accountant from "./Accountant";
import Tax from "./Tax";
import Notifications, { Reminders } from "./Notifications";
import WhatsApp from "./WhatsApp";
import Plan from "./Plan";
import Team from "./Team";
import BusinessInfo from "./BusinessInfo";
import InvoiceStyle from "./InvoiceStyle";
import CashClose from "./CashClose";
import { syncStripe } from "./api";
import { DesktopSheet } from "./Desktop";

const TABS = [
  { id: "home", icon: HomeIcon, C: Home },
  { id: "sales", icon: ShoppingBag, C: Sales },
  { id: "invoices", icon: FileText, C: Invoices },
  { id: "customers", icon: Users, C: Customers },
  { id: "settings", icon: SettingsIcon, C: Settings },
];

const SHEETS = {
  newSale: NewSale, sale: SaleDetail, invoice: InvoiceDetail, customer: CustomerDetail, addCustomer: AddCustomer, pin: PinSetup,
  more: More, products: Products, product: ProductForm, bulk: BulkAdd, ocr: Ocr, collect: Collect, payments: Payments,
  recurring: Recurring, reports: Reports, accountant: Accountant, tax: Tax, notifications: Notifications, reminders: Reminders,
  whatsapp: WhatsApp, plan: Plan, team: Team, business: BusinessInfo, invoiceStyle: InvoiceStyle, cashClose: CashClose, desktop: DesktopSheet,
};

const BottomNav = ({ tab, onTab }) => {
  const t = useT();
  return (
    <nav className="absolute inset-x-0 bottom-0 z-30 grid h-[76px] grid-cols-5 border-t border-slate-200 bg-white px-1 pb-2 shadow-[0_-1px_3px_rgba(0,0,0,0.04)]" data-testid="bottom-nav">
      {TABS.map((x) => {
        const active = tab === x.id;
        return (
          <button key={x.id} onClick={() => onTab(x.id)} aria-current={active ? "page" : undefined} data-testid={`nav-${x.id}`} className="flex min-h-[56px] flex-col items-center justify-center gap-1">
            <span className={cx("flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200", active ? "bg-[#e8eef6] text-[#1f3a5f]" : "text-slate-500")}>
              <x.icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 2} />
            </span>
            <span className={cx("text-[11px] leading-none", active ? "font-bold text-[#1f3a5f]" : "font-medium text-slate-500")}>{t(x.id)}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default function Shell() {
  const app = useApp();
  const { biz, runDueRecurring } = app;
  const [tab, setTab] = useState("home");
  const [stack, setStack] = useState([]);
  const mainRef = useRef(null);
  const Active = TABS.find((t) => t.id === tab).C;

  useEffect(() => {
    if (biz.recurring.some((r) => r.active && new Date(r.nextDate) <= new Date())) runDueRecurring();
    syncStripe(app);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTab = (id) => {
    setTab(id);
    mainRef.current?.scrollTo(0, 0);
  };
  const openSheet = (s) => setStack((st) => (s.replace ? [...st.slice(0, -1), s] : [...st, s]));
  const closeSheet = () => setStack((st) => st.slice(0, -1));

  return (
    <div className="absolute inset-0" data-testid="app-shell">
      <main ref={mainRef} className="absolute inset-x-0 bottom-[76px] top-0 overflow-y-auto">
        <Active key={tab} onNewSale={() => openSheet({ type: "newSale" })} openSheet={openSheet} />
      </main>
      <BottomNav tab={tab} onTab={goTab} />
      {stack.map((s, i) => {
        const C = SHEETS[s.type];
        return (
          <C
            key={`${i}-${s.type}-${s.id || ""}`}
            id={s.id}
            params={s}
            onClose={closeSheet}
            openSheet={openSheet}
            onDone={() => {
              setStack([]);
              goTab("sales");
            }}
          />
        );
      })}
    </div>
  );
}
