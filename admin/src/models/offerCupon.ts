export class OfferCupon {
  id?: string;
  description: string;
  code: string;
  startDate?: string;
  validUntil?: string;
  quantity?: number;
  used: number;
  active: boolean = true;
  storeId?: string;
  storeName?: string;
  discountPercent?:number;
  discountNumber?:number;

  constructor() {
  }
}
