import { useEffect, useState } from "react";
import { api } from "../api";
import type { Merchant, Payout } from "../types";

export default function PayoutsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [merchantId, setMerchantId] = useState<string>("");
  const [list, setList] = useState<Payout[]>([]);
  const [lastRun, setLastRun] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api
      .listMerchants()
      .then((m: Merchant[]) => setMerchants(m))
      .catch((e) => setErr(e.message));
  }, []);

  const load = async () => {
    if (!merchantId) return;
    try {
      const ps: Payout[] = await api.listPayouts(merchantId);
      setList(ps);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const run = async () => {
    if (!merchantId) return;
    try {
      const res = await api.runPayout(merchantId);
      setLastRun(res);
      load();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="page">
      <h2>Payouts</h2>
      {err && <p style={{ color: "crimson" }}>Error: {err}</p>}

      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <select
          value={merchantId}
          onChange={(e) => setMerchantId(e.target.value)}
        >
          <option value="">Select merchant…</option>
          {merchants.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <button onClick={load} disabled={!merchantId}>
          Load
        </button>
        <button onClick={run} disabled={!merchantId}>
          Run payout
        </button>
      </div>

      {lastRun && (
        <div style={{ marginTop: 12 }}>
          <b>Last run:</b>
          <pre style={{ background: "#f7f7f7", padding: 8, overflow: "auto" }}>
            {JSON.stringify(lastRun, null, 2)}
          </pre>
        </div>
      )}

      <h3 style={{ marginTop: 16 }}>History</h3>
      <ul>
        {list.map((p) => (
          <li key={p.id}>
            <b>{new Date(p.createdAt).toLocaleString()}</b> — total {p.total}{" "}
            (cents), items: {p.items.length}
          </li>
        ))}
      </ul>
    </div>
  );
}
