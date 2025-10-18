import { useEffect, useState } from "react";
import { api } from "../api";
import type { ConfigRow } from "../types";

export default function ConfigPage() {
  // Local UI state
  const [loading, setLoading] = useState(false);
  const [cfg, setCfg] = useState<ConfigRow | null>(null);
  const [A, setA] = useState(10);
  const [B, setB] = useState(0);
  const [D, setD] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  // Load config on mount
  useEffect(() => {
    setLoading(true);
    api
      .getConfig()
      .then((c: ConfigRow) => {
        setCfg(c);
        if (c) {
          setA(c.A_fixed ?? 0);
          setB(c.B_bps ?? 0);
          setD(c.D_bps ?? 0);
        }
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Save handler
  const save = async () => {
    setErr(null);
    setLoading(true);
    try {
      const updated = await api.setConfig(A, B, D);
      setCfg(updated);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2>Config (A/B/D)</h2>
      {loading && <p>Loading...</p>}
      {err && <p style={{ color: "crimson" }}>Error: {err}</p>}
      <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        {/* Inputs kept minimal; values are in cents/bps as per backend */}
        <label>
          A_fixed (cents):{" "}
          <input
            type="number"
            value={A}
            onChange={(e) => setA(Number(e.target.value))}
          />
        </label>
        <label>
          B_bps:{" "}
          <input
            type="number"
            value={B}
            onChange={(e) => setB(Number(e.target.value))}
          />
        </label>
        <label>
          D_bps:{" "}
          <input
            type="number"
            value={D}
            onChange={(e) => setD(Number(e.target.value))}
          />
        </label>
        <button onClick={save}>Save</button>
      </div>

      {cfg && (
        <div style={{ marginTop: 16 }}>
          <code>
            Current: A={cfg.A_fixed}c, B={cfg.B_bps} bps, D={cfg.D_bps} bps
          </code>
        </div>
      )}
    </div>
  );
}
