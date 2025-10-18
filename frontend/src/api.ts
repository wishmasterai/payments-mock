// Tiny fetch helpers with JSON handling and basic error surfacing.

import type { ConfigRow, Merchant, Payment, Payout } from "./types";

async function http<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

export const api = {
  // Config
  getConfig: () => http<ConfigRow>("/api/config"),
  setConfig: (A_fixed: number, B_bps: number, D_bps: number) =>
    http<ConfigRow>("/api/config", {
      method: "POST",
      body: JSON.stringify({ A_fixed, B_bps, D_bps }),
    }),

  // Merchants
  createMerchant: (name: string, C_bps: number) =>
    http<Merchant>("/api/merchants", {
      method: "POST",
      body: JSON.stringify({ name, C_bps }),
    }),
  listMerchants: () => http<Merchant[]>("/api/merchants"),

  // Payments
  createPayment: (merchantId: string, amount: number) =>
    http<Payment>("/api/payments", {
      method: "POST",
      body: JSON.stringify({ merchantId, amount }),
    }),
  listPayments: (merchantId?: string, status?: string) => {
    const q = new URLSearchParams();
    if (merchantId) q.set("merchantId", merchantId);
    if (status) q.set("status", status);
    return http<Payment[]>(`/api/payments?${q.toString()}`);
  },
  toProcessed: (ids: string[]) =>
    http<Payment[]>("/api/payments/processed", {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),
  toCompleted: (ids: string[]) =>
    http<Payment[]>("/api/payments/completed", {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),

  // Payouts
  runPayout: (merchantId: string) =>
    http<any>("/api/payouts/run", {
      method: "POST",
      body: JSON.stringify({ merchantId }),
    }),
  listPayouts: (merchantId: string) =>
    http<Payout[]>(`/api/payouts?merchantId=${encodeURIComponent(merchantId)}`),
};
