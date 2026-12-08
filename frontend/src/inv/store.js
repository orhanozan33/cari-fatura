import { createContext, useContext, useEffect, useState } from "react";

const KEY = "invoicebank_v1";
export const DEMO_EMAIL = "demo@ornekticaret.com";
export const LOW_STOCK = 5;

export const CURRENCIES = [
  { code: "CAD", symbol: "CA$", name: "Kanada doları" },
  { code: "TRY", symbol: "₺", name: "Türk lirası" },
  { code: "USD", symbol: "US$", name: "ABD doları" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "İngiliz sterlini" },
];

export const LANGUAGES = [
  { code: "tr", name: "Türkçe" },
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
  { code: "ar", name: "العربية" },
];

export const COUNTRIES = [
  { code: "CA", name: "Kanada", currency: "CAD", regions: ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba", "Nova Scotia", "Saskatchewan"] },
  { code: "TR", name: "Türkiye", currency: "TRY", regions: ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Gaziantep"] },
  { code: "US", name: "Amerika Birleşik Devletleri", currency: "USD", regions: ["New York", "California", "Texas", "Florida", "Illinois", "New Jersey"] },
  { code: "DE", name: "Almanya", currency: "EUR", regions: ["Bavyera", "Berlin", "Hessen", "Kuzey Ren-Vestfalya", "Baden-Württemberg"] },
  { code: "GB", name: "Birleşik Krallık", currency: "GBP", regions: ["İngiltere", "İskoçya", "Galler", "Kuzey İrlanda"] },
];

export const round2 = (n) => Math.round(n * 100) / 100;

export const fmt = (n, code) => {
  const c = CURRENCIES.find((x) => x.code === code) || CURRENCIES[0];
  return c.symbol + Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

export const fmtDate = (iso) => {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  if (sameDay(d, Date.now())) return `Bugün, ${time}`;
  if (sameDay(d, Date.now() - 864e5)) return `Dün, ${time}`;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
};

export const invoiceNo = (n) => `INV-${String(n).padStart(4, "0")}`;

const at = (daysAgo, h, m) => {
  const d = new Date(Date.now() - daysAgo * 864e5);
  d.setHours(h, m, 0, 0);
  if (daysAgo === 0 && d.getTime() > Date.now()) return new Date(Date.now() - 60e3).toISOString();
  return d.toISOString();
};

const seedBusiness = (currency) => {
  const products = [
    { id: "p1", name: "Sızma zeytinyağı 1 L", price: 24.99, stock: 18 },
    { id: "p2", name: "Türk kahvesi 250 g", price: 12.5, stock: 30 },
    { id: "p3", name: "Fıstıklı lokum kutusu", price: 9.99, stock: 22 },
    { id: "p4", name: "Rize çayı 1 kg", price: 19.99, stock: 14 },
    { id: "p5", name: "Tahin 600 g", price: 8.75, stock: 26 },
  ];
  const customers = [
    { id: "c1", name: "Ayşe Yılmaz", phone: "+1 416 555 0134", email: "ayse.yilmaz@example.com", balance: { [currency]: 99.98 } },
    { id: "c2", name: "Mehmet Demir", phone: "+1 647 555 0178", email: "", balance: { [currency]: 0 } },
    { id: "c3", name: "Kuzey Market Ltd.", phone: "+1 905 555 0112", email: "siparis@kuzeymarket.example.com", balance: { [currency]: 0 } },
  ];
  const line = (p, qty) => ({ productId: p.id, name: p.name, price: p.price, qty });
  const raw = [
    { cust: customers[2], type: "carili", items: [line(products[3], 3), line(products[4], 2)], date: at(6, 11, 5), status: "paid" },
    { cust: null, type: "pesin", items: [line(products[1], 1), line(products[2], 1)], date: at(3, 16, 40), status: "paid" },
    { cust: customers[1], type: "pesin", items: [line(products[3], 2)], date: at(1, 10, 15), status: "paid" },
    { cust: customers[0], type: "carili", items: [line(products[0], 2), line(products[1], 4)], date: at(0, 9, 30), status: "pending" },
  ];
  const sales = [];
  const invoices = [];
  raw.forEach((r, i) => {
    const total = round2(r.items.reduce((s, it) => s + it.price * it.qty, 0));
    const base = { customerId: r.cust?.id || null, customerName: r.cust?.name || "Peşin müşteri", items: r.items, total, currency, date: r.date };
    sales.unshift({ id: `s${i + 1}`, type: r.type, invoiceId: `i${i + 1}`, ...base });
    invoices.unshift({ id: `i${i + 1}`, no: invoiceNo(i + 1), saleId: `s${i + 1}`, status: r.status, ...base });
  });
  return { products, customers, sales, invoices, nextInvoice: raw.length + 1 };
};

const emptyBiz = () => ({ setup: null, products: [], customers: [], sales: [], invoices: [], nextInvoice: 1, settings: { pin: null, logo: null, stamp: null, signature: null } });

const initial = () => ({
  onboarded: false,
  session: null,
  users: { [DEMO_EMAIL]: { name: "Elif Kaya", business: "Örnek Ticaret", password: "demo1234" } },
  data: {
    [DEMO_EMAIL]: { ...emptyBiz(), ...seedBusiness("CAD"), setup: { language: "tr", country: "CA", region: "Ontario", currency: "CAD" } },
  },
});

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : initial();
  } catch {
    return initial();
  }
};

export const getStats = (biz) => {
  const cur = biz.setup.currency;
  const today = biz.sales.filter((s) => sameDay(s.date, Date.now()));
  const debtors = biz.customers.filter((c) => (c.balance[cur] || 0) > 0);
  return {
    todayTotal: round2(today.reduce((s, x) => s + x.total, 0)),
    todayCount: today.length,
    receivable: round2(debtors.reduce((s, c) => s + c.balance[cur], 0)),
    debtorCount: debtors.length,
    lowStock: biz.products.filter((p) => p.stock <= LOW_STOCK).length,
  };
};

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [state, setState] = useState(load);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const user = state.session ? { email: state.session, ...state.users[state.session] } : null;
  const biz = state.session ? state.data[state.session] : null;

  const updateBiz = (fn) =>
    setState((s) => {
      const d = structuredClone(s.data[s.session]);
      fn(d);
      return { ...s, data: { ...s.data, [s.session]: d } };
    });

  const register = ({ name, business, email, password }) => {
    const e = email.trim().toLowerCase();
    if (state.users[e]) return "Bu e-posta ile kayıtlı bir hesap var. Giriş yapın.";
    setState((s) => ({
      ...s,
      session: e,
      users: { ...s.users, [e]: { name: name.trim(), business: business.trim(), password } },
      data: { ...s.data, [e]: emptyBiz() },
    }));
    setUnlocked(true);
    return null;
  };

  const login = (email, password) => {
    const e = email.trim().toLowerCase();
    if (!state.users[e] || state.users[e].password !== password) return "E-posta veya şifre hatalı.";
    setState((s) => ({ ...s, session: e }));
    setUnlocked(false);
    return null;
  };

  const actions = {
    completeOnboarding: () => setState((s) => ({ ...s, onboarded: true })),
    register,
    login,
    logout: () => {
      setState((s) => ({ ...s, session: null }));
      setUnlocked(false);
    },
    unlock: (pin) => {
      if (pin !== biz.settings.pin) return false;
      setUnlocked(true);
      return true;
    },
    saveSetup: (setup) =>
      updateBiz((d) => {
        if (!d.sales.length) Object.assign(d, seedBusiness(setup.currency));
        d.setup = setup;
      }),
    setLanguage: (language) => updateBiz((d) => { d.setup.language = language; }),
    setPin: (pin) => updateBiz((d) => { d.settings.pin = pin; }),
    setAsset: (key, value) => updateBiz((d) => { d.settings[key] = value; }),
    addCustomer: (c) => {
      const id = `c${Date.now()}`;
      updateBiz((d) => { d.customers.unshift({ id, ...c, balance: { [d.setup.currency]: 0 } }); });
      return id;
    },
    addSale: ({ customerId, type, items }) => {
      const no = invoiceNo(biz.nextInvoice);
      updateBiz((d) => {
        const cur = d.setup.currency;
        const cust = d.customers.find((c) => c.id === customerId);
        const total = round2(items.reduce((s, it) => s + it.price * it.qty, 0));
        const ts = Date.now();
        const base = { customerId: cust?.id || null, customerName: cust?.name || "Peşin müşteri", items, total, currency: cur, date: new Date().toISOString() };
        d.sales.unshift({ id: `s${ts}`, type, invoiceId: `i${ts}`, ...base });
        d.invoices.unshift({ id: `i${ts}`, no: invoiceNo(d.nextInvoice), saleId: `s${ts}`, status: type === "carili" ? "pending" : "paid", ...base });
        d.nextInvoice += 1;
        items.forEach((it) => {
          const p = d.products.find((x) => x.id === it.productId);
          p.stock = Math.max(0, p.stock - it.qty);
        });
        if (type === "carili") cust.balance[cur] = round2((cust.balance[cur] || 0) + total);
      });
      return no;
    },
    markInvoicePaid: (id) =>
      updateBiz((d) => {
        const inv = d.invoices.find((x) => x.id === id);
        inv.status = "paid";
        const cust = d.customers.find((c) => c.id === inv.customerId);
        if (cust) cust.balance[inv.currency] = Math.max(0, round2((cust.balance[inv.currency] || 0) - inv.total));
      }),
    collectCustomer: (id) =>
      updateBiz((d) => {
        const cust = d.customers.find((c) => c.id === id);
        d.invoices.forEach((inv) => { if (inv.customerId === id) inv.status = "paid"; });
        Object.keys(cust.balance).forEach((k) => { cust.balance[k] = 0; });
      }),
  };

  return <Ctx.Provider value={{ state, user, biz, unlocked, ...actions }}>{children}</Ctx.Provider>;
}

export const readImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, 480 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
