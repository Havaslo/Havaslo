export type TaxpayerStatusState = "idle" | "active" | "inactive" | "unknown";

export type TaxpayerStatusResponse = {
  inn: string;
  status: TaxpayerStatusState;
  title: string;
  description: string | null;
  raw_status: string | null;
};