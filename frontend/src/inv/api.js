const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const createCheckout = async (body) => {
  const r = await fetch(`${API}/payments/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, origin_url: window.location.origin }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Stripe ödeme oturumu oluşturulamadı");
  return data;
};

export const checkoutStatus = async (sessionId) => {
  const r = await fetch(`${API}/payments/status/${sessionId}`);
  return r.ok ? (await r.json()).payment_status : "pending";
};

export const syncStripe = async ({ biz, settlePayment, expirePayment }) => {
  let paid = 0;
  for (const p of biz.payments.filter((x) => x.status === "pending" && x.sessionId)) {
    const st = await checkoutStatus(p.sessionId).catch(() => "pending");
    if (st === "paid") {
      settlePayment(p.id);
      paid += 1;
    } else if (st === "expired" || st === "failed") expirePayment(p.id);
  }
  return paid;
};
