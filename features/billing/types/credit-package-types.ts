export interface CreditPackage {
  creditPackageId: number;
  name: string;
  description: string;
  priceUsd: number;
  baseCredits: number;
  bonusCredits: number;
  stripePriceId: string;
}

export interface CheckoutSessionResponse {
  checkoutUrl: string;
  sessionId: string;
}

export interface CreateCheckoutSessionPayload {
  creditPackageId: number;
}
