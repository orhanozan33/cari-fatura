import { useEffect } from "react";
import LANG from "./lang.json";
import { setLocale } from "./store";

const TR = { home: "Ana Sayfa", sales: "Satışlar", invoices: "Faturalar", customers: "Müşteriler", settings: "Ayarlar", newSale: "Yeni satış", today: "Bugünkü satış", receivable: "Açık alacak", lowStock: "Düşük stok", gm: "Günaydın", gd: "İyi günler", ge: "İyi akşamlar", sub: "Bugünkü işlerinize tek ekrandan göz atın.", collect: "Ödeme al", products: "Ürünler", reports: "Raporlar", all: "Tümü" };
const t = (k) => TR[k];
export const useT = () => t;

const NUM = /\d+(?:[.,:]\d+)*/g;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const build = (dict) => {
  const exact = new Map();
  const patterns = [];
  Object.entries(dict).forEach(([k, v]) => {
    if (/\{\d\}/.test(k)) {
      patterns.push({ len: k.length, re: new RegExp(`^${esc(k).replace(/\\\{\d\\\}/g, "(.+?)")}$`), order: [...k.matchAll(/\{(\d)\}/g)].map((m) => m[1]), out: v });
      return;
    }
    exact.set(k, v);
    if (NUM.test(k)) exact.set(k.replace(NUM, "#"), v.replace(NUM, "#"));
  });
  patterns.sort((a, b) => b.len - a.len);
  return { exact, patterns };
};
const TABLES = Object.fromEntries(Object.entries(LANG).map(([l, d]) => [l, build(d)]));

const lookup = (tb, c, depth = 0) => {
  if (tb.exact.has(c)) return tb.exact.get(c);
  const nums = [];
  const masked = c.replace(NUM, (n) => { nums.push(n); return "#"; });
  if (nums.length && tb.exact.has(masked)) {
    let i = 0;
    return tb.exact.get(masked).replace(/#/g, () => nums[i++]);
  }
  if (depth > 1) return null;
  for (const p of tb.patterns) {
    const m = c.match(p.re);
    if (m) {
      const vals = {};
      p.order.forEach((n, i) => { vals[n] = lookup(tb, m[i + 1], depth + 1) ?? m[i + 1]; });
      return p.out.replace(/\{(\d)\}/g, (_, n) => vals[n] ?? "");
    }
  }
  for (const sep of [" · ", ": ", " / ", ", "]) {
    if (c.includes(sep)) {
      const parts = c.split(sep).map((x) => lookup(tb, x, depth + 1) ?? x);
      if (parts.join(sep) !== c) return parts.join(sep);
    }
  }
  return null;
};

const translate = (text, lang) => {
  const tb = TABLES[lang];
  if (!tb) return text;
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!m[2]) return text;
  const r = lookup(tb, m[2].replace(/\s+/g, " "));
  return r == null ? text : m[1] + r + m[3];
};

const ATTRS = ["placeholder", "aria-label", "title", "alt"];
const texts = new WeakMap();
const attrs = new WeakMap();
let current = "tr";

const sync = (rec, cur) => {
  const r = rec && cur === rec.out ? rec : { s: cur };
  r.out = translate(r.s, current);
  return r;
};
const doText = (n) => {
  const r = sync(texts.get(n), n.nodeValue);
  texts.set(n, r);
  if (n.nodeValue !== r.out) n.nodeValue = r.out;
};
const doAttrs = (el) => {
  const store = attrs.get(el) || {};
  ATTRS.forEach((a) => {
    const cur = el.getAttribute(a);
    if (cur == null) return;
    const r = sync(store[a], cur);
    store[a] = r;
    if (cur !== r.out) el.setAttribute(a, r.out);
  });
  attrs.set(el, store);
};
const walk = (node) => {
  if (node.nodeType === 3) return doText(node);
  if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(node.tagName)) return undefined;
  doAttrs(node);
  node.childNodes.forEach(walk);
  return undefined;
};

let observer = null;
const start = () => {
  if (observer) return;
  observer = new MutationObserver((list) => {
    list.forEach((m) => {
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    });
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
};

export const useDomI18n = (lang) => {
  setLocale(lang);
  useEffect(() => {
    current = lang;
    document.documentElement.lang = lang;
    start();
    walk(document.body);
  }, [lang]);
};
