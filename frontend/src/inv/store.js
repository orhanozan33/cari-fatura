import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const KEY = "invoicebank_v4";
export const DEMO_EMAIL = "demo@ornekticaret.com";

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
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "it", name: "Italiano" },
  { code: "es", name: "Español" },
];

export const resolveLang = (code) => {
  const c = !code || code === "auto" ? (navigator.language || "tr").slice(0, 2).toLowerCase() : code;
  return LANGUAGES.some((l) => l.code === c) ? c : "tr";
};

export const COUNTRIES = [
  { code: "CA", name: "Kanada", currency: "CAD", regions: ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba", "Nova Scotia", "Saskatchewan"] },
  { code: "TR", name: "Türkiye", currency: "TRY", regions: ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Gaziantep"] },
  { code: "US", name: "Amerika Birleşik Devletleri", currency: "USD", regions: ["New York", "California", "Texas", "Florida", "Illinois", "New Jersey"] },
  { code: "DE", name: "Almanya", currency: "EUR", regions: ["Bavyera", "Berlin", "Hessen", "Kuzey Ren-Vestfalya", "Baden-Württemberg"] },
  { code: "GB", name: "Birleşik Krallık", currency: "GBP", regions: ["İngiltere", "İskoçya", "Galler", "Kuzey İrlanda"] },
  { code: "FR", name: "Fransa", currency: "EUR", regions: ["Île-de-France", "Provence", "Occitanie", "Bretagne"] },
  { code: "IT", name: "İtalya", currency: "EUR", regions: ["Lombardiya", "Lazio", "Toskana", "Veneto"] },
  { code: "ES", name: "İspanya", currency: "EUR", regions: ["Madrid", "Katalonya", "Endülüs", "Valensiya"] },
];

const TAX = {
  CA: { _: ["GST", 5], Ontario: ["HST", 13], Quebec: ["GST + QST", 14.975], "British Columbia": ["GST + PST", 12], Alberta: ["GST", 5], Manitoba: ["GST + RST", 12], "Nova Scotia": ["HST", 14], Saskatchewan: ["GST + PST", 11] },
  TR: { _: ["KDV", 20] },
  US: { _: ["Sales Tax", 0], "New York": ["Sales Tax", 4], California: ["Sales Tax", 7.25], Texas: ["Sales Tax", 6.25], Florida: ["Sales Tax", 6], Illinois: ["Sales Tax", 6.25], "New Jersey": ["Sales Tax", 6.625] },
  DE: { _: ["MwSt", 19] },
  GB: { _: ["VAT", 20] },
  FR: { _: ["TVA", 20] },
  IT: { _: ["IVA", 22] },
  ES: { _: ["IVA", 21] },
};
export const suggestTax = (setup) => {
  const [name, rate] = TAX[setup.country]?.[setup.region] || TAX[setup.country]?._ || ["Vergi", 0];
  return { name, rate };
};

export const ROLES = {
  owner: { label: "Sahip", desc: "Tam yetki", level: 3 },
  manager: { label: "Yönetici", desc: "Günlük yönetim", level: 2 },
  member: { label: "Üye", desc: "Görüntüleme + satış oluşturma", level: 1 },
};

export const PLANS = [
  { id: "free", name: "Ücretsiz", price: 0, limit: 20, features: ["Ayda 20 fatura", "1 kullanıcı", "PDF fatura"] },
  { id: "pro", name: "Pro", price: 9.99, limit: null, features: ["Sınırsız fatura", "Kart, Tap to Pay ve ödeme linki", "WhatsApp ve tekrarlayan fatura", "3 kullanıcı"] },
  { id: "business", name: "İşletme", price: 24.99, limit: null, features: ["Pro'daki her şey", "Sınırsız kullanıcı ve roller", "Muhasebeci raporu, masaüstü panel"] },
];

export const METHODS = { cash: "Nakit", card: "Kart (Stripe)", nfc: "Tap to Pay", link: "Ödeme linki", refund: "İade" };
export const FREQ = { weekly: "Haftalık", monthly: "Aylık" };
export const LEDGER = { sale: "Satış", payment: "Tahsilat", cancel: "İptal", refund: "İade", reopen: "Ödeme geri alındı", recurring: "Tekrarlayan fatura" };

export const SAMPLE_CATALOGS = [
  { id: "market", name: "Market / Bakkal", items: [["Ekmek", 1.5, 40], ["Süt 1 L", 2.25, 30], ["Yumurta 10'lu", 4.5, 25], ["Beyaz peynir 500 g", 7.9, 15], ["Zeytin 400 g", 6.5, 18], ["Makarna 500 g", 1.75, 50]] },
  { id: "kafe", name: "Kafe", items: [["Türk kahvesi", 4.5, 99], ["Latte", 5.75, 99], ["Çay", 2.5, 99], ["Simit", 3, 30], ["Cheesecake dilim", 7.5, 12], ["Limonata", 4.25, 40]] },
  { id: "kirtasiye", name: "Kırtasiye", items: [["A4 defter", 3.5, 60], ["Tükenmez kalem", 1.25, 120], ["Kurşun kalem", 0.75, 150], ["Silgi", 0.5, 80], ["Dosya 10'lu", 4, 35]] },
  { id: "kuafor", name: "Kuaför / Berber", items: [["Saç kesimi", 25, 99], ["Sakal tıraşı", 12, 99], ["Fön", 18, 99], ["Saç boyama", 60, 99], ["Bakım şampuanı", 14.5, 20]] },
];

const TEMPLATES = {
  invoice: "Merhaba {musteri}, {isletme} tarafından düzenlenen {no} numaralı faturanız {tutar} tutarındadır. Teşekkür ederiz.",
  statement: "Merhaba {musteri}, {isletme} cari hesap ekstreniz: güncel bakiyeniz {tutar}.",
  reminder: "Merhaba {musteri}, {no} numaralı {tutar} tutarındaki ödemenizi hatırlatmak isteriz. {isletme}",
};

export const round2 = (n) => Math.round(n * 100) / 100;
export const num = (v) => parseFloat(String(v).replace(",", ".")) || 0;
const uid = () => `${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
const nowIso = () => new Date().toISOString();

export const fmt = (n, code) => {
  const c = CURRENCIES.find((x) => x.code === code) || CURRENCIES[0];
  const v = Number(n || 0);
  return (v < 0 ? "−" : "") + c.symbol + Math.abs(v).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

let LOCALE = "tr-TR";
export const setLocale = (lang) => { LOCALE = { tr: "tr-TR", en: "en-CA", fr: "fr-FR", de: "de-DE", it: "it-IT", es: "es-ES" }[lang]; };
export const dayKey = (d) => { const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

export const fmtDate = (iso) => {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  if (sameDay(d, Date.now())) return `Bugün, ${time}`;
  if (sameDay(d, Date.now() - 864e5)) return `Dün, ${time}`;
  return d.toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" });
};
export const fmtDay = (iso) => new Date(iso).toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" });

export const invoiceNo = (n) => `INV-${String(n).padStart(4, "0")}`;
export const saleNo = (n) => `S-${String(n).padStart(4, "0")}`;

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
  const ledger = [];
  const payments = [];
  raw.forEach((r, i) => {
    const total = round2(r.items.reduce((s, it) => s + it.price * it.qty, 0));
    const carili = r.type === "carili";
    const no = invoiceNo(i + 1);
    const base = { customerId: r.cust?.id || null, customerName: r.cust?.name || "Peşin müşteri", items: r.items, subtotal: total, tax: 0, taxName: "", total, currency, date: r.date };
    sales.unshift({ id: `s${i + 1}`, no: saleNo(i + 1), type: r.type, status: "active", invoiceId: `i${i + 1}`, ...base });
    invoices.unshift({ id: `i${i + 1}`, no, saleId: `s${i + 1}`, status: r.status, carili, ...base });
    if (carili) ledger.unshift({ id: `l${i}a`, customerId: r.cust.id, date: r.date, kind: "sale", ref: no, amount: total });
    if (r.status === "paid") {
      payments.unshift({ id: `pay${i + 1}`, date: r.date, amount: total, method: carili ? "card" : "cash", invoiceId: `i${i + 1}`, invoiceNo: no, customerId: base.customerId, customerName: base.customerName, status: "succeeded" });
      if (carili) ledger.unshift({ id: `l${i}b`, customerId: r.cust.id, date: r.date, kind: "payment", ref: no, amount: -total });
    }
  });
  return {
    products, customers, sales, invoices, ledger, payments,
    nextInvoice: raw.length + 1,
    nextSale: raw.length + 1,
    recurring: [{ id: "r1", customerId: "c3", title: "Aylık tedarik aboneliği", amount: 149, freq: "monthly", nextDate: new Date(Date.now() + 12 * 864e5).toISOString(), active: true }],
    team: [
      { id: "t1", name: "Deniz Arslan", email: "deniz@ornekticaret.example.com", role: "manager" },
      { id: "t2", name: "Burak Şahin", email: "burak@ornekticaret.example.com", role: "member" },
    ],
    notifications: [
      { id: "n2", date: at(0, 9, 31), kind: "overdue", title: "Ödeme bekliyor · INV-0004", text: `Ayşe Yılmaz · ${fmt(99.98, currency)}`, read: false, invoiceId: "i4" },
      { id: "n1", date: at(6, 11, 6), kind: "payment", title: "Ödeme alındı", text: `Kuzey Market Ltd. · ${fmt(77.47, currency)} · Kart (Stripe)`, read: true },
    ],
  };
};

const emptyBiz = () => ({
  setup: null, products: [], customers: [], sales: [], invoices: [], ledger: [], payments: [], recurring: [], team: [], notifications: [], closings: [],
  nextInvoice: 1, nextSale: 1, plan: "free", actingRole: "owner",
  settings: {
    pin: null, logo: null, stamp: null, signature: null,
    tax: { enabled: false, name: "", rate: 0 },
    reminders: { stock: true, lowStock: 5, payment: true, paymentDays: 7 },
    templates: { ...TEMPLATES },
    accountantEmail: "",
    business: { phone: "", address: "", email: "", taxNo: "" },
    invoiceStyle: { color: "#1f3a5f", layout: "band" },
  },
});

const demoBiz = () => {
  const d = { ...emptyBiz(), ...seedBusiness("CAD"), setup: { language: resolveLang("auto"), country: "CA", region: "Ontario", currency: "CAD" } };
  d.settings.business = { phone: "+1 416 555 0100", address: "250 Queen St W, Toronto, ON M5V 1Z7", email: "info@ornekticaret.example.com", taxNo: "123456789 RT0001" };
  return d;
};

const initial = () => ({
  onboarded: false,
  session: null,
  desktop: false,
  users: { [DEMO_EMAIL]: { name: "Elif Kaya", business: "Örnek Ticaret", password: "demo1234" } },
  data: {
    [DEMO_EMAIL]: demoBiz(),
  },
});

const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.users && s.data ? s : initial();
  } catch {
    return initial();
  }
};

export const getStats = (biz) => {
  const cur = biz.setup.currency;
  const today = biz.sales.filter((s) => s.status === "active" && sameDay(s.date, Date.now()));
  const debtors = biz.customers.filter((c) => (c.balance[cur] || 0) > 0);
  return {
    todayTotal: round2(today.reduce((s, x) => s + x.total, 0)),
    todayCount: today.length,
    receivable: round2(debtors.reduce((s, c) => s + c.balance[cur], 0)),
    debtorCount: debtors.length,
    lowStock: biz.products.filter((p) => p.stock <= biz.settings.reminders.lowStock).length,
  };
};

export const getQuota = (biz) => {
  const now = new Date();
  const used = biz.invoices.filter((i) => {
    const d = new Date(i.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const plan = PLANS.find((p) => p.id === biz.plan);
  return { used, plan, limit: plan.limit, full: plan.limit != null && used >= plan.limit };
};

const note = (d, kind, title, text, extra) => d.notifications.unshift({ id: `n${uid()}`, date: nowIso(), kind, title, text, read: false, ...extra });
const charge = (d, customerId, kind, ref, amount) => {
  const c = d.customers.find((x) => x.id === customerId);
  const cur = d.setup.currency;
  c.balance[cur] = round2((c.balance[cur] || 0) + amount);
  d.ledger.unshift({ id: `l${uid()}`, customerId, date: nowIso(), kind, ref, amount });
};
const taxOf = (d, subtotal) => {
  const t = d.settings.tax;
  return t.enabled && t.rate > 0 ? { tax: round2((subtotal * t.rate) / 100), taxName: `${t.name} %${t.rate}` } : { tax: 0, taxName: "" };
};

const settle = (d, pay) => {
  pay.status = "succeeded";
  if (pay.invoiceId) {
    const inv = d.invoices.find((x) => x.id === pay.invoiceId);
    if (inv.status === "pending") {
      inv.status = "paid";
      inv.paidVia = pay.method;
      if (inv.customerId && inv.carili) charge(d, inv.customerId, "payment", inv.no, -inv.total);
    }
  } else if (pay.customerId) {
    charge(d, pay.customerId, "payment", METHODS[pay.method], -pay.amount);
    let left = pay.amount;
    [...d.invoices].reverse().forEach((inv) => {
      if (inv.customerId === pay.customerId && inv.status === "pending" && inv.total <= left + 0.001) {
        inv.status = "paid";
        inv.paidVia = pay.method;
        left = round2(left - inv.total);
      }
    });
  }
  note(d, "payment", "Ödeme alındı", `${pay.customerName} · ${fmt(pay.amount, d.setup.currency)} · ${METHODS[pay.method]}`);
};

const runRecurring = (d, r) => {
  const cur = d.setup.currency;
  const cust = d.customers.find((c) => c.id === r.customerId);
  const { tax, taxName } = taxOf(d, r.amount);
  const total = round2(r.amount + tax);
  const no = invoiceNo(d.nextInvoice);
  d.nextInvoice += 1;
  d.invoices.unshift({ id: `i${uid()}`, no, saleId: null, status: "pending", carili: true, recurring: true, customerId: cust.id, customerName: cust.name, items: [{ productId: null, name: r.title, price: r.amount, qty: 1 }], subtotal: r.amount, tax, taxName, total, currency: cur, date: nowIso() });
  charge(d, cust.id, "recurring", no, total);
  const next = new Date(r.nextDate);
  if (r.freq === "weekly") next.setDate(next.getDate() + 7);
  else next.setMonth(next.getMonth() + 1);
  r.nextDate = next.toISOString();
  note(d, "recurring", `Tekrarlayan fatura kesildi · ${no}`, `${cust.name} · ${fmt(total, cur)}`);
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
  const role = biz?.actingRole || "owner";
  const can = (min) => ROLES[role].level >= ROLES[min].level;
  const guard = (min, fn) => (...a) => (can(min) ? fn(...a) : toast.error(`Bu işlem için ${ROLES[min].label} yetkisi gerekir.`));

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
    setUnlocked(true);
    return null;
  };

  const actions = {
    completeOnboarding: () => setState((s) => ({ ...s, onboarded: true })),
    register,
    login,
    logout: () => {
      setState((s) => ({ ...s, session: null, desktop: false }));
      setUnlocked(false);
    },
    setDesktop: (desktop) => setState((s) => ({ ...s, desktop })),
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
    updateSettings: (fn) => updateBiz((d) => fn(d.settings)),
    saveBusiness: ({ name, ...info }) =>
      setState((st) => {
        const d = structuredClone(st.data[st.session]);
        d.settings.business = info;
        return { ...st, users: { ...st.users, [st.session]: { ...st.users[st.session], business: name } }, data: { ...st.data, [st.session]: d } };
      }),
    setPlan: (plan) => updateBiz((d) => { d.plan = plan; }),
    setActingRole: (r) => updateBiz((d) => { d.actingRole = r; }),
    addMember: (m) => updateBiz((d) => { d.team.push({ id: `t${uid()}`, ...m }); }),
    setMemberRole: (id, r) => updateBiz((d) => { d.team.find((m) => m.id === id).role = r; }),
    removeMember: (id) => updateBiz((d) => { d.team = d.team.filter((m) => m.id !== id); }),
    addCustomer: (c) => {
      const id = `c${uid()}`;
      updateBiz((d) => { d.customers.unshift({ id, ...c, balance: { [d.setup.currency]: 0 } }); });
      return id;
    },
    saveProduct: (p) =>
      updateBiz((d) => {
        const ex = d.products.find((x) => x.id === p.id);
        if (ex) Object.assign(ex, p);
        else d.products.unshift({ ...p, id: `p${uid()}` });
      }),
    removeProduct: (id) => updateBiz((d) => { d.products = d.products.filter((p) => p.id !== id); }),
    addProducts: (list) => updateBiz((d) => { list.forEach((p) => d.products.unshift({ id: `p${uid()}`, ...p })); }),
    addSale: ({ customerId, type, items }) => {
      const no = invoiceNo(biz.nextInvoice);
      updateBiz((d) => {
        const cur = d.setup.currency;
        const cust = d.customers.find((c) => c.id === customerId);
        const subtotal = round2(items.reduce((s, it) => s + it.price * it.qty, 0));
        const { tax, taxName } = taxOf(d, subtotal);
        const total = round2(subtotal + tax);
        const id = uid();
        const carili = type === "carili";
        const invNo = invoiceNo(d.nextInvoice);
        const base = { customerId: cust?.id || null, customerName: cust?.name || "Peşin müşteri", items, subtotal, tax, taxName, total, currency: cur, date: nowIso() };
        d.sales.unshift({ id: `s${id}`, no: saleNo(d.nextSale), type, status: "active", invoiceId: `i${id}`, ...base });
        d.invoices.unshift({ id: `i${id}`, no: invNo, saleId: `s${id}`, status: carili ? "pending" : "paid", carili, ...base });
        d.nextInvoice += 1;
        d.nextSale += 1;
        const rem = d.settings.reminders;
        items.forEach((it) => {
          const p = d.products.find((x) => x.id === it.productId);
          p.stock = Math.max(0, p.stock - it.qty);
          if (rem.stock && p.stock <= rem.lowStock) note(d, "stock", `Düşük stok · ${p.name}`, `Kalan stok: ${p.stock}`);
        });
        if (carili) charge(d, cust.id, "sale", invNo, total);
        else d.payments.unshift({ id: `pay${id}`, date: nowIso(), amount: total, method: "cash", invoiceId: `i${id}`, invoiceNo: invNo, customerId: base.customerId, customerName: base.customerName, status: "succeeded" });
      });
      return no;
    },
    cancelSale: (id) =>
      updateBiz((d) => {
        const s = d.sales.find((x) => x.id === id);
        if (!s || s.status !== "active") return;
        const inv = d.invoices.find((x) => x.id === s.invoiceId);
        s.status = "cancelled";
        s.items.forEach((it) => {
          const p = d.products.find((x) => x.id === it.productId);
          if (p) p.stock += it.qty;
        });
        if (inv.status === "pending" && inv.customerId && inv.carili) charge(d, inv.customerId, "cancel", inv.no, -inv.total);
        if (inv.status === "paid") d.payments.unshift({ id: `pay${uid()}`, date: nowIso(), amount: -s.total, method: "refund", invoiceId: inv.id, invoiceNo: inv.no, customerId: s.customerId, customerName: s.customerName, status: "succeeded" });
        inv.status = "cancelled";
        const { id: _i, no: _n, ...rest } = s;
        d.sales.unshift({ ...rest, id: `s${uid()}`, no: saleNo(d.nextSale), status: "reversal", reversalOf: s.no, subtotal: -s.subtotal, tax: -s.tax, total: -s.total, date: nowIso() });
        d.nextSale += 1;
      }),
    recordPayment: (p) => {
      const id = `pay${uid()}`;
      updateBiz((d) => {
        const pay = { id, date: nowIso(), status: "pending", ...p };
        d.payments.unshift(pay);
        if (!p.sessionId) settle(d, pay);
      });
      return id;
    },
    settlePayment: (id) =>
      updateBiz((d) => {
        const pay = d.payments.find((x) => x.id === id);
        if (pay?.status === "pending") settle(d, pay);
      }),
    expirePayment: (id) => updateBiz((d) => { const pay = d.payments.find((x) => x.id === id); if (pay?.status === "pending") pay.status = "expired"; }),
    closeDay: (c) => updateBiz((d) => { d.closings = [c, ...d.closings.filter((x) => x.day !== c.day)]; }),
    markInvoiceUnpaid: (id) =>
      updateBiz((d) => {
        const inv = d.invoices.find((x) => x.id === id);
        if (inv?.status !== "paid") return;
        inv.status = "pending";
        delete inv.paidVia;
        if (inv.customerId) {
          inv.carili = true;
          charge(d, inv.customerId, "reopen", inv.no, inv.total);
        }
        d.payments.unshift({ id: `pay${uid()}`, date: nowIso(), amount: -inv.total, method: "refund", invoiceId: inv.id, invoiceNo: inv.no, customerId: inv.customerId, customerName: inv.customerName, status: "succeeded" });
      }),
    toggleInvoiceMarks: (id) => updateBiz((d) => { const inv = d.invoices.find((x) => x.id === id); inv.hideMarks = !inv.hideMarks; }),
    addRecurring: (r) => updateBiz((d) => { d.recurring.unshift({ id: `r${uid()}`, active: true, ...r }); }),
    toggleRecurring: (id) => updateBiz((d) => { const r = d.recurring.find((x) => x.id === id); r.active = !r.active; }),
    removeRecurring: (id) => updateBiz((d) => { d.recurring = d.recurring.filter((r) => r.id !== id); }),
    runRecurringNow: (id) => updateBiz((d) => runRecurring(d, d.recurring.find((r) => r.id === id))),
    runDueRecurring: () =>
      updateBiz((d) => {
        d.recurring.forEach((r) => {
          let n = 0;
          while (r.active && new Date(r.nextDate) <= new Date() && n++ < 12) runRecurring(d, r);
        });
      }),
    checkReminders: () => {
      const rem = biz.settings.reminders;
      const late = rem.payment ? biz.invoices.filter((i) => i.status === "pending" && Date.now() - new Date(i.date) >= rem.paymentDays * 864e5) : [];
      const low = rem.stock ? biz.products.filter((p) => p.stock <= rem.lowStock) : [];
      updateBiz((d) => {
        late.forEach((i) => note(d, "overdue", `Ödeme gecikti · ${i.no}`, `${i.customerName} · ${fmt(i.total, i.currency)}`, { invoiceId: i.id }));
        low.forEach((p) => note(d, "stock", `Düşük stok · ${p.name}`, `Kalan stok: ${p.stock}`));
      });
      return late.length + low.length;
    },
    logSend: (title, text) => updateBiz((d) => note(d, "send", title, text)),
    markAllRead: () => updateBiz((d) => { d.notifications.forEach((n) => { n.read = true; }); }),
  };

  return <Ctx.Provider value={{ state, user, biz, unlocked, role, can, guard, ...actions }}>{children}</Ctx.Provider>;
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
