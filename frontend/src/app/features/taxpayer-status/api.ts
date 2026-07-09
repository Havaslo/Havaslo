import { apiRequest } from "../../lib/api";
import type { TaxpayerStatusResponse } from "./types";

export function fetchTaxpayerStatus(inn: string) {
  return apiRequest<TaxpayerStatusResponse>("/api/taxpayer-status", {
    method: "POST",
    body: JSON.stringify({ inn }),
  });
}