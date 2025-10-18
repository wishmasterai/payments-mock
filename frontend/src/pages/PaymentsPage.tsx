import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import type { Merchant, Payment } from "../types";

export default function PaymentsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [merchantId, setMerchantId] = useState<string>("");
  const [amount, setAmount] = useState<number>(0);
  const [list, setList] = useState<Payment[]>([]);
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState<string | null>(null);
  const [showInUAH, setShowInUAH] = useState(false);
  const [showFees, setShowFees] = useState(false);

  useEffect(() => {
    // Load merchants for dropdown
    api
      .listMerchants()
      .then((m: Merchant[]) => setMerchants(m))
      .catch((e) => setErr(e.message));
  }, []);

  const refresh = async () => {
    if (!merchantId) return;
    try {
      const payments: Payment[] = await api.listPayments(merchantId);
      setList(payments);
      setSel({});
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const create = async () => {
    if (!merchantId || amount <= 0) return;
    try {
      await api.createPayment(merchantId, amount);
      setAmount(0);
      refresh();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const idsSelected = useMemo(
    () => Object.keys(sel).filter((id) => sel[id]),
    [sel],
  );

  const toProcessed = async () => {
    if (idsSelected.length === 0) return;
    try {
      await api.toProcessed(idsSelected);
      refresh();
    } catch (e: any) {
      setErr(e.message);
    }
  };
  const toCompleted = async () => {
    if (idsSelected.length === 0) return;
    try {
      await api.toCompleted(idsSelected);
      refresh();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  // Calculate totals
  const totals = useMemo(() => {
    return list.reduce(
      (acc, p) => ({
        amount: acc.amount + p.amount,
        payout_amt: acc.payout_amt + p.payout_amt,
        paid_amount: acc.paid_amount + p.paidAmount,
        avail_proc: acc.avail_proc + p.avail_proc,
        avail_comp: acc.avail_comp + p.avail_comp,
        a_fixed: acc.a_fixed + p.a_fixed,
        b_fee: acc.b_fee + p.b_fee,
        c_fee: acc.c_fee + p.c_fee,
        d_hold: acc.d_hold + p.d_hold,
      }),
      {
        amount: 0,
        payout_amt: 0,
        paid_amount: 0,
        avail_proc: 0,
        avail_comp: 0,
        a_fixed: 0,
        b_fee: 0,
        c_fee: 0,
        d_hold: 0,
      },
    );
  }, [list]);

  return (
    <div className="page">
      <h2>Payments</h2>
      {err && <p style={{ color: "crimson" }}>Error: {err}</p>}

      {/* Controls */}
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
        <button onClick={refresh} disabled={!merchantId}>
          Load
        </button>
        <label style={{ marginLeft: 16 }}>
          <input
            type="checkbox"
            checked={showInUAH}
            onChange={(e) => setShowInUAH(e.target.checked)}
          />{" "}
          Show in UAH (₴)
        </label>
        <label style={{ marginLeft: 8 }}>
          <input
            type="checkbox"
            checked={showFees}
            onChange={(e) => setShowFees(e.target.checked)}
          />{" "}
          Show Fees (A/B/C/D)
        </label>
      </div>

      {/* Create form */}
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <input
          type="number"
          placeholder="Amount (cents)"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
        <button onClick={create} disabled={!merchantId || amount <= 0}>
          Create
        </button>
      </div>

      {/* Bulk actions */}
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <button onClick={toProcessed} disabled={idsSelected.length === 0}>
          → PROCESSED
        </button>
        <button onClick={toCompleted} disabled={idsSelected.length === 0}>
          → COMPLETED
        </button>
        <span>Selected: {idsSelected.length}</span>
      </div>

      {/* Table */}
      <table
        style={{ marginTop: 12, borderCollapse: "collapse", width: "100%" }}
      >
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}></th>
            <th style={{ textAlign: "left" }}>ID</th>
            <th style={{ textAlign: "left" }}>Status</th>
            <th style={{ textAlign: "left" }}>Amount</th>
            {showFees && (
              <>
                <th style={{ textAlign: "left" }}>A (Fixed)</th>
                <th style={{ textAlign: "left" }}>B (Platform)</th>
                <th style={{ textAlign: "left" }}>C (Merchant)</th>
                <th style={{ textAlign: "left" }}>D (Hold)</th>
              </>
            )}
            <th style={{ textAlign: "left" }}>Payout</th>
            <th style={{ textAlign: "left" }}>Paid</th>
            <th style={{ textAlign: "left" }}>Avail(PROC)</th>
            <th style={{ textAlign: "left" }}>Avail(COMP)</th>
          </tr>
        </thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td>
                <input
                  type="checkbox"
                  checked={!!sel[p.id]}
                  onChange={(e) =>
                    setSel((s) => ({ ...s, [p.id]: e.target.checked }))
                  }
                />
              </td>
              <td>
                <code>{p.id}</code>
              </td>
              <td>{p.status}</td>
              <td>
                {showInUAH ? `${(p.amount / 100).toFixed(2)} ₴` : p.amount}
              </td>
              {showFees && (
                <>
                  <td>
                    {showInUAH
                      ? `${(p.a_fixed / 100).toFixed(2)} ₴`
                      : p.a_fixed}
                  </td>
                  <td>
                    {showInUAH ? `${(p.b_fee / 100).toFixed(2)} ₴` : p.b_fee}
                  </td>
                  <td>
                    {showInUAH ? `${(p.c_fee / 100).toFixed(2)} ₴` : p.c_fee}
                  </td>
                  <td>
                    {showInUAH ? `${(p.d_hold / 100).toFixed(2)} ₴` : p.d_hold}
                  </td>
                </>
              )}
              <td>
                {showInUAH
                  ? `${(p.payout_amt / 100).toFixed(2)} ₴`
                  : p.payout_amt}
              </td>
              <td>
                {showInUAH
                  ? `${(p.paidAmount / 100).toFixed(2)} ₴`
                  : p.paidAmount}
              </td>
              <td>
                {showInUAH
                  ? `${(p.avail_proc / 100).toFixed(2)} ₴`
                  : p.avail_proc}
              </td>
              <td>
                {showInUAH
                  ? `${(p.avail_comp / 100).toFixed(2)} ₴`
                  : p.avail_comp}
              </td>
            </tr>
          ))}
          <tr style={{ fontWeight: "bold" }}>
            <td></td>
            <td></td>
            <td>Total</td>
            <td>
              {showInUAH
                ? `${(totals.amount / 100).toFixed(2)} ₴`
                : totals.amount}
            </td>
            {showFees && (
              <>
                <td>
                  {showInUAH
                    ? `${(totals.a_fixed / 100).toFixed(2)} ₴`
                    : totals.a_fixed}
                </td>
                <td>
                  {showInUAH
                    ? `${(totals.b_fee / 100).toFixed(2)} ₴`
                    : totals.b_fee}
                </td>
                <td>
                  {showInUAH
                    ? `${(totals.c_fee / 100).toFixed(2)} ₴`
                    : totals.c_fee}
                </td>
                <td>
                  {showInUAH
                    ? `${(totals.d_hold / 100).toFixed(2)} ₴`
                    : totals.d_hold}
                </td>
              </>
            )}
            <td>
              {showInUAH
                ? `${(totals.payout_amt / 100).toFixed(2)} ₴`
                : totals.payout_amt}
            </td>
            <td>
              {showInUAH
                ? `${(totals.paid_amount / 100).toFixed(2)} ₴`
                : totals.paid_amount}
            </td>
            <td>
              {showInUAH
                ? `${(totals.avail_proc / 100).toFixed(2)} ₴`
                : totals.avail_proc}
            </td>
            <td>
              {showInUAH
                ? `${(totals.avail_comp / 100).toFixed(2)} ₴`
                : totals.avail_comp}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
