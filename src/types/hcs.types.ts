export type HCSMessageType =
  | 'MERCHANT_CONFIG'
  | 'INVOICE'
  | 'PAYMENT_RECEIPT'
  | 'SUBSCRIPTION_AUTHORIZATION';

export interface HCSMessage {
  type: HCSMessageType;
  timestamp: string;
  data: Record<string, unknown>;
  sequenceNumber?: number;
}
