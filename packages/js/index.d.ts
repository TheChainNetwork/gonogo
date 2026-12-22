export type Verdict = "proceed" | "caution" | "stop";
export interface CheckInput { url: string; business_name?: string; country?: string; amount_usd?: number }
export interface Signal { value: unknown; reason: string; checked_at: string; data_freshness: string; status: "good" | "warn" | "bad" | "unknown" }
export interface CheckResult {
  schema_version: string; domain: string; verdict: Verdict; score: number; summary: string;
  signals: Record<string, Signal>; checked_at: string; cached: boolean; disclaimer: string; test?: boolean;
}
export interface GoNoGoOptions { paid?: boolean; fetch?: typeof fetch; baseUrl?: string; timeoutMs?: number }
export class GoNoGoError extends Error { status?: number; code?: string; body?: unknown }
export class GoNoGo { constructor(options?: GoNoGoOptions); check(input: string | CheckInput): Promise<CheckResult> }
export function checkMerchant(input: string | CheckInput): Promise<CheckResult>;
export const checkMerchantTool: { name: string; description: string; parameters: Record<string, unknown> };
