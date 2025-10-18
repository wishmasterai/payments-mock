// Minimal DTO/types mirrored from backend responses

export type ConfigRow = {
  id: number;
  A_fixed: number;
  B_bps: number;
  D_bps: number;
  updatedAt: string;
};

export type Merchant = {
  id: string;
  name: string;
  C_bps: number;
  balance: number;
  createdAt: string;
};

export type Payment = {
  id: string;
  merchantId: string;
  amount: number;
  status: "ACCEPTED" | "PROCESSED" | "COMPLETED" | "PAID";
  a_fixed: number;
  b_fee: number;
  c_fee: number;
  d_hold: number;
  payout_amt: number;
  avail_proc: number;
  avail_comp: number;
  paidAmount: number;
  createdAt: string;
  paidAt?: string;
};

export type Payout = {
  id: string;
  merchantId: string;
  total: number;
  createdAt: string;
  items: { id: string; paymentId: string; amount: number }[];
};
