export class OfferCupon {
  id?: string;
  description: string;
  code: string;
  validUntil: string;
  quantity?: number;
  discountPercent?:number;
  discountNumber?:number;
  active?: boolean;

  constructor() {
  }
}
