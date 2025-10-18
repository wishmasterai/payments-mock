import { useEffect, useState } from "react";
import { api } from "../api";
import type { Merchant } from "../types";

export default function MerchantsPage() {
  const [name, setName] = useState("");
  const [C, setC] = useState(0);
  const [list, setList] = useState<Merchant[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const refresh = async () => {
    setErr(null);
    try {
      const m = await api.listMerchants();
      setList(m);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const create = async () => {
    if (!name.trim()) return;
    try {
      await api.createMerchant(name.trim(), C);
      setName("");
      setC(0);
      refresh();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="page">
      <h2>Merchants</h2>
      {err && <p style={{ color: "crimson" }}>Error: {err}</p>}
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {/* Simple form to create merchant */}
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          placeholder="C_bps"
          value={C}
          onChange={(e) => setC(Number(e.target.value))}
        />
        <button onClick={create}>Create</button>
        <button onClick={refresh}>Refresh</button>
      </div>
      <ul style={{ marginTop: 12 }}>
        {list.map((m) => (
          <li key={m.id}>
            <b>{m.name}</b> — C={m.C_bps} bps — Balance:{" "}
            {(m.balance / 100).toFixed(2)} ₴ ({m.balance} cents){" "}
            <small>({m.id})</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
