import { useState } from "react";
import { FileText } from "lucide-react";
import { useApp, DEMO_EMAIL } from "./store";
import { Button, Field, inputCls, cx } from "./ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (mode, f) => {
  const e = {};
  if (mode === "register") {
    if (!f.name.trim()) e.name = "Görünen adınızı yazın.";
    if (!f.business.trim()) e.business = "İşletme adını yazın.";
  }
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Geçerli bir e-posta adresi yazın.";
  if (f.password.length < 6) e.password = "Şifre en az 6 karakter olmalı.";
  return e;
};

export default function Auth() {
  const { login, register } = useApp();
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", business: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate(mode, f);
    setErrors(e);
    setFormError("");
    if (Object.keys(e).length) return;
    const err = mode === "login" ? login(f.email, f.password) : register(f);
    if (err) setFormError(err);
  };

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setFormError("");
  };

  const field = (k, label, type, placeholder, autoComplete) => (
    <Field label={label} id={`auth-${k}`} error={errors[k]}>
      <input id={`auth-${k}`} data-testid={`auth-${k}-input`} type={type} value={f[k]} onChange={set(k)} placeholder={placeholder} autoComplete={autoComplete} className={cx(inputCls, errors[k] && "border-red-400")} />
    </Field>
  );

  return (
    <div className="absolute inset-0 overflow-y-auto bg-[#f8fafc]" data-testid="auth-screen">
      <form onSubmit={submit} className="flex min-h-full flex-col px-5 pb-6 pt-10 animate-fade-up" noValidate>
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1f3a5f] text-white">
          <FileText className="h-6 w-6" />
        </span>
        <h1 className="mt-6 text-[26px] font-bold leading-tight tracking-tight text-slate-900">{mode === "login" ? "Tekrar hoş geldiniz" : "Hesabınızı oluşturun"}</h1>
        <p className="mt-2 text-[15px] text-slate-600">{mode === "login" ? "Satışlarınıza ve carilerinize kaldığınız yerden devam edin." : "Birkaç bilgiyle işletmenizi hemen açın."}</p>

        <div className="mt-7 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1" role="tablist">
          {[["login", "Giriş yap"], ["register", "Kayıt ol"]].map(([m, l]) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} data-testid={`auth-tab-${m}`} onClick={() => switchMode(m)} className={cx("h-11 rounded-lg text-[15px] font-semibold transition-colors", mode === m ? "bg-white text-[#1f3a5f] shadow-sm" : "text-slate-500")}>
              {l}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {mode === "register" && field("name", "Görünen ad", "text", "Örn. Elif Kaya", "name")}
          {mode === "register" && field("business", "İşletme adı", "text", "Örn. Örnek Ticaret", "organization")}
          {field("email", "E-posta", "email", "ornek@isletme.com", "email")}
          {field("password", "Şifre", "password", "En az 6 karakter", mode === "login" ? "current-password" : "new-password")}
        </div>

        {formError && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert" data-testid="auth-form-error">
            {formError}
          </p>
        )}

        <div className="mt-auto pt-8">
          <Button type="submit" className="h-[52px] w-full" data-testid="auth-submit-button">
            {mode === "login" ? "Giriş yap" : "Kayıt ol"}
          </Button>
          {mode === "login" && (
            <Button type="button" variant="text" className="mt-2 w-full" data-testid="auth-demo-button" onClick={() => login(DEMO_EMAIL, "demo1234")}>
              Örnek Ticaret hesabıyla dene
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
