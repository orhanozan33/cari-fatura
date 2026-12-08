import { useState } from "react";
import { toast } from "sonner";
import { useApp } from "./store";
import { Button, Field, Sheet, cx, inputCls } from "./ui";

export default function AddCustomer({ onClose, openSheet }) {
  const { addCustomer, guard } = useApp();
  const [f, setF] = useState({ name: "", phone: "", email: "" });
  const [error, setError] = useState("");

  const save = guard("manager", () => {
    if (!f.name.trim()) {
      setError("Müşteri adını yazın.");
      return;
    }
    const id = addCustomer({ name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() });
    toast.success("Müşteri eklendi");
    openSheet({ type: "customer", id, replace: true });
  });

  const input = (k, label, type, ph) => (
    <Field label={label} id={`add-customer-${k}`} error={k === "name" ? error : ""}>
      <input id={`add-customer-${k}`} data-testid={`add-customer-${k}-input`} type={type} value={f[k]} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={cx(inputCls, k === "name" && error && "border-red-400")} />
    </Field>
  );

  return (
    <Sheet
      title="Yeni müşteri"
      onClose={onClose}
      testId="add-customer-sheet"
      footer={
        <Button className="h-[52px] w-full" onClick={save} data-testid="add-customer-save-button">
          Müşteriyi kaydet
        </Button>
      }
    >
      <div className="space-y-4 px-5 py-5">
        {input("name", "Ad / unvan", "text", "Örn. Can Öztürk")}
        {input("phone", "Telefon", "tel", "+1 416 555 0100")}
        {input("email", "E-posta", "email", "musteri@ornek.com")}
      </div>
    </Sheet>
  );
}
