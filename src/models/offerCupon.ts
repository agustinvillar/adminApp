export class OfferCupon {
  readonly id: string;
  readonly description: string;
  readonly code: string;
  readonly validUntil: string;
  readonly quantity?: number;
  readonly discountPercent?:number;
  readonly discountNumber?:number;
  readonly active?: boolean;
  readonly startDate?: string;
  readonly stores: Array<{ storeId: string, storeName: string }>;
  readonly used: number;
  readonly usedInStore: number;
  payments?: {
    amount: number,
    quantity: number
  } 

  constructor() {
  }
}