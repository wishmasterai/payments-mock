import { Link, Route, Routes } from "react-router-dom";
import ConfigPage from "./pages/ConfigPage";
import MerchantsPage from "./pages/MerchantsPage";
import PaymentsPage from "./pages/PaymentsPage";
import PayoutsPage from "./pages/PayoutsPage";

// Minimal shell with plain CSS for readability
export default function App() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
      {/* Simple top nav */}
      <nav style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <Link to="/">Config</Link>
        <Link to="/merchants">Merchants</Link>
        <Link to="/payments">Payments</Link>
        <Link to="/payouts">Payouts</Link>
      </nav>

      <Routes>
        <Route path="/" element={<ConfigPage />} />
        <Route path="/merchants" element={<MerchantsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/payouts" element={<PayoutsPage />} />
      </Routes>
    </div>
  );
}
