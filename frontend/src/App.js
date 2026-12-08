import "@/App.css";
import { Toaster } from "sonner";
import { AppProvider, useApp } from "@/inv/store";
import Onboarding from "@/inv/Onboarding";
import Auth from "@/inv/Auth";
import Setup from "@/inv/Setup";
import PinLock from "@/inv/PinLock";
import Shell from "@/inv/Shell";

const Router = () => {
  const { state, biz, unlocked } = useApp();
  if (!state.onboarded) return <Onboarding />;
  if (!state.session) return <Auth />;
  if (!biz.setup) return <Setup />;
  if (biz.settings.pin && !unlocked) return <PinLock />;
  return <Shell />;
};

function App() {
  return (
    <AppProvider>
      <div className="phone-stage">
        <div className="phone-frame" data-testid="phone-frame">
          <Router />
          <Toaster position="top-center" richColors offset={64} visibleToasts={1} duration={2200} toastOptions={{ style: { fontFamily: "'Plus Jakarta Sans', sans-serif" } }} />
        </div>
      </div>
    </AppProvider>
  );
}

export default App;
