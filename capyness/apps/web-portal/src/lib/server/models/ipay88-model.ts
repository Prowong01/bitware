/** iPay88 Response Payload Interface */
export interface IPay88Response {
  MerchantCode: string;
  PaymentId: string;
  RefNo: string;
  TransId?: string;
  Amount: string;
  Currency: string;
  Status: string;
  Signature: string;
}

/** iPay88 Payment Status Types */
export type IPay88PaymentStatus = '1' | '0' | '-1';

/** iPay88 Payment Status Descriptions */
export const IPay88_STATUS_DESCRIPTIONS: Record<IPay88PaymentStatus, string> = {
  '1': 'Success',
  '0': 'Failed',
  '-1': 'Cancelled'
} as const;
